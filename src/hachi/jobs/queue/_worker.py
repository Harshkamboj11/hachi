"""Run queued jobs: the worker, the handler registry, and the resident thread."""

import logging
import threading
import time
from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from typing import Any

from hachi.core.events import JOB_RETRY
from hachi.jobs.queue._job import JobQueue, JobResult, JobStatus

logger = logging.getLogger(__name__)


class JobWorker:
    """Executes jobs from the queue with retry logic and event emission.

    Dispatch order:
      1. ``job.func``: a live callable (in-memory only, not durable across restarts).
      2. ``job.handler_name`` resolved via ``registry``: used by SQLiteJobQueue; the
         handler is called with ``**job.payload``.

    Typically driven by a ``ResidentWorkerThread`` in production.
    """

    def __init__(
        self,
        queue: JobQueue,
        on_job_event: Callable[[str, dict[str, Any]], None] | None = None,
        registry: "JobRegistry | None" = None,
    ):
        self.queue = queue
        self.on_job_event = on_job_event or (lambda *_a, **_kw: None)
        self.registry = registry
        self._running = False

    def execute_one(self) -> bool:
        """Fetch and execute one pending job.

        Returns:
            True if a job was executed, False if queue is empty.
        """
        jobs = self.queue.get_pending(limit=1)
        if not jobs:
            return False

        job = jobs[0]
        logger.debug(f"Executing job {job.name} (id={job.job_id})")

        claimed = self.queue.update_status(job.job_id, JobStatus.RUNNING)
        if not claimed:
            return False

        self.on_job_event(
            "job.started",
            {
                "job_id": job.job_id,
                "job_name": job.name,
                "job_type": job.job_type,
                "kind": job.job_type,
                "label": job.name,
            },
        )

        start_time = datetime.now(UTC)
        result = None

        try:
            if job.func:
                output = job.func(*job.args, **job.kwargs)
            elif job.handler_name and self.registry and job.handler_name in self.registry:
                handler = self.registry.resolve(job.handler_name)
                assert handler is not None  # guaranteed by the `in` check above
                output = handler(**job.payload)
            else:
                # No callable and no registered handler, so the job can never run.
                # Fail immediately without retrying (retries would all hit the same wall).
                duration = (datetime.now(UTC) - start_time).total_seconds()
                result = JobResult(
                    status=JobStatus.FAILED,
                    error=f"Job {job.name!r}: no callable func and handler_name "
                    f"{job.handler_name!r} is not in registry",
                    duration_seconds=duration,
                )
                logger.warning(
                    "Job %r is unexecutable (no func, no handler); failing without retry",
                    job.name,
                )
                self.on_job_event(
                    "job.failed",
                    {
                        "job_id": job.job_id,
                        "job_name": job.name,
                        "kind": job.job_type,
                        "status": JobStatus.FAILED.value,
                        "label": job.name,
                        "attempt": job.attempt,
                        "error": result.error,
                        "duration_seconds": duration,
                    },
                )
                self.queue.update_status(job.job_id, JobStatus.FAILED, result=result)
                return True
            duration = (datetime.now(UTC) - start_time).total_seconds()
            result = JobResult(
                status=JobStatus.COMPLETED,
                output=output,
                duration_seconds=duration,
            )
            logger.debug(f"Job {job.name} completed in {duration:.2f}s")
            self.on_job_event(
                "job.completed",
                {
                    "job_id": job.job_id,
                    "job_name": job.name,
                    "duration_seconds": duration,
                    "kind": job.job_type,
                    "label": job.name,
                },
            )
        except Exception as e:
            duration = (datetime.now(UTC) - start_time).total_seconds()
            job.attempt += 1

            if job.attempt < job.max_retries:
                # Retry with backoff
                backoff = job.backoff_base_seconds ** (job.attempt - 1)
                logger.warning(
                    f"Job {job.name} attempt {job.attempt} failed: {e}. "
                    f"Will retry in {backoff:.1f}s"
                )
                job.scheduled_for = (datetime.now(UTC) + timedelta(seconds=backoff)).isoformat()
                # Persist the incremented attempt counter and backoff timestamp.
                # SQLiteJobQueue exposes update_attempt for this; fall back to
                # update_status for the in-memory backend which tracks it in-object.
                _update_attempt = getattr(self.queue, "update_attempt", None)
                if callable(_update_attempt):
                    _update_attempt(job.job_id, job.attempt, job.scheduled_for)
                else:
                    self.queue.update_status(job.job_id, JobStatus.PENDING)
                self.on_job_event(
                    JOB_RETRY,
                    {
                        "job_id": job.job_id,
                        "job_name": job.name,
                        "kind": job.job_type,
                        "label": job.name,
                        "attempt": job.attempt,
                        "error": str(e),
                        "backoff_seconds": backoff,
                    },
                )
            else:
                # Retries exhausted and the handler exists: route to dead-letter so
                # the job is preserved for re-drive rather than silently discarded.
                # (Jobs with no handler can never run, so they stay terminal FAILED.)
                result = JobResult(
                    status=JobStatus.DEAD_LETTER,
                    error=str(e),
                    exception=f"{type(e).__name__}: {str(e)}",
                    duration_seconds=duration,
                )
                logger.error(
                    "Job %r moved to dead-letter after %d attempt(s): %s",
                    job.name,
                    job.attempt,
                    e,
                )
                self.on_job_event(
                    "job.dead_letter",
                    {
                        "job_id": job.job_id,
                        "job_name": job.name,
                        "kind": job.job_type,
                        "status": JobStatus.DEAD_LETTER.value,
                        "label": job.name,
                        "attempt": job.attempt,
                        "error": str(e),
                        "duration_seconds": duration,
                    },
                )

        if result:
            self.queue.update_status(job.job_id, result.status, result=result)

        return True


class JobRegistry:
    """Maps job handler names to callable implementations.

    Named handlers are registered once at startup; the SQLiteJobQueue stores the
    name + a serializable payload so jobs survive process restarts.
    """

    def __init__(self) -> None:
        self._handlers: dict[str, Callable[..., Any]] = {}

    def register(self, name: str, handler: Callable[..., Any]) -> None:
        """Register a handler under ``name``. Overwrites any prior binding."""
        self._handlers[name] = handler

    def resolve(self, name: str) -> Callable[..., Any] | None:
        return self._handlers.get(name)

    def __contains__(self, name: object) -> bool:
        return name in self._handlers


class ResidentWorkerThread:
    """Daemon thread that continuously drains a JobQueue via a JobWorker.

    Start once at agent boot; ``AgentSession._drain_job_queue()`` becomes a
    no-op while this thread is running. On shutdown, ``stop()`` signals the
    thread to exit and joins it with a short timeout.

    When the queue is idle (``execute_one`` returns False), the thread also runs
    a periodic retention sweep every ``sweep_interval_seconds`` seconds (BB-72):
    old completed jobs, idempotency keys, interaction-log rows, daily-spend rows,
    and file-edit checkpoints are pruned according to the configured TTLs.
    """

    def __init__(
        self,
        worker: JobWorker,
        poll_interval: float = 0.5,
        *,
        session_store: "Any | None" = None,
        checkpoint_manager: "Any | None" = None,
        sweep_interval_seconds: float = 3600.0,
        jobs_retention_hours: int = 24,
        interaction_log_retention_days: int = 90,
        idempotency_key_retention_hours: int = 48,
        daily_spend_retention_days: int = 365,
        checkpoint_retention_days: int = 30,
    ) -> None:
        self._worker = worker
        self._poll_interval = poll_interval
        self._session_store = session_store
        self._checkpoint_manager = checkpoint_manager
        self._sweep_interval = sweep_interval_seconds
        self._jobs_retention_hours = jobs_retention_hours
        self._interaction_log_retention_days = interaction_log_retention_days
        self._idempotency_key_retention_hours = idempotency_key_retention_hours
        self._daily_spend_retention_days = daily_spend_retention_days
        self._checkpoint_retention_days = checkpoint_retention_days
        self._last_sweep: float = 0.0  # initialized in _run so first idle fires the sweep
        self._stop_event = threading.Event()
        self._thread = threading.Thread(
            target=self._run,
            daemon=True,
            name="hachi-job-worker",
        )

    def start(self) -> None:
        self._thread.start()
        logger.debug("ResidentWorkerThread started")

    def stop(self, timeout: float = 2.0) -> None:
        self._stop_event.set()
        self._thread.join(timeout=timeout)
        logger.debug("ResidentWorkerThread stopped (alive=%s)", self._thread.is_alive())

    @property
    def is_running(self) -> bool:
        return self._thread.is_alive()

    def _run(self) -> None:
        self._last_sweep = time.monotonic()
        while not self._stop_event.is_set():
            try:
                ran = self._worker.execute_one()
                if not ran:
                    self._stop_event.wait(self._poll_interval)
                    self._maybe_sweep()
            except Exception:
                logger.exception("ResidentWorkerThread: uncaught error in execute_one")
                self._stop_event.wait(self._poll_interval)
                self._maybe_sweep()  # keep sweep ticking even when the job path errors

    def _maybe_sweep(self) -> None:
        now = time.monotonic()
        if now - self._last_sweep < self._sweep_interval:
            return
        self._last_sweep = now
        self._do_sweep()

    def _do_sweep(self) -> None:
        """Run all retention-cleanup routines (BB-72)."""
        try:
            removed = self._worker.queue.cleanup_completed(
                older_than_hours=self._jobs_retention_hours
            )
            if removed:
                logger.info("RetentionSweep: pruned %d completed job(s)", removed)
        except Exception:
            logger.exception("RetentionSweep: error cleaning up jobs")

        if self._session_store is not None:
            try:
                n = self._session_store.cleanup_idempotency_keys(
                    older_than_hours=self._idempotency_key_retention_hours
                )
                if n:
                    logger.info("RetentionSweep: pruned %d idempotency key(s)", n)
            except Exception:
                logger.exception("RetentionSweep: error cleaning up idempotency keys")

            try:
                n = self._session_store.cleanup_interaction_log(
                    older_than_days=self._interaction_log_retention_days
                )
                if n:
                    logger.info("RetentionSweep: pruned %d interaction_log row(s)", n)
            except Exception:
                logger.exception("RetentionSweep: error cleaning up interaction log")

            try:
                n = self._session_store.cleanup_daily_spend(
                    older_than_days=self._daily_spend_retention_days
                )
                if n:
                    logger.info("RetentionSweep: pruned %d daily_spend row(s)", n)
            except Exception:
                logger.exception("RetentionSweep: error cleaning up daily spend")

        if self._checkpoint_manager is not None:
            try:
                n = self._checkpoint_manager.prune_old_snapshots(
                    older_than_days=self._checkpoint_retention_days
                )
                if n:
                    logger.info("RetentionSweep: pruned %d old checkpoint(s)", n)
            except Exception:
                logger.exception("RetentionSweep: error pruning checkpoints")
