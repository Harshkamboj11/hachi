"""JSON persistence for schedules, safe across threads and processes."""

from __future__ import annotations

import json
import logging
import os
import tempfile
import threading
from typing import TYPE_CHECKING

from hachi.core.storage import file_lock
from hachi.jobs.scheduler._schedule import Schedule

if TYPE_CHECKING:
    from pathlib import Path

logger = logging.getLogger(__name__)


class ScheduleStore:
    """JSON-backed persistence for schedules (survives restart).

    **Cross-process safety**: reads and writes are serialized with a cross-process
    advisory file lock (:func:`hachi.core.storage.file_lock`) in addition to
    the in-process :class:`threading.RLock`.  This prevents the TUI process and a
    background daemon that share the same ``schedules.json`` from racing each other
    (last-write-wins corruption, double-fires on stale ``next_run``).

    **Atomic saves**: :meth:`save` writes to a sibling temp file and uses
    :func:`os.replace` (atomic on Windows and POSIX when source/dest are on the
    same filesystem) so a crash mid-write never leaves a partial/corrupt JSON file.
    """

    def __init__(self, path: Path):
        self._path = path
        self._lock = threading.RLock()

    def load(self) -> list[Schedule]:
        """Load schedules from disk, acquiring both the in-process and file locks."""
        with self._lock:
            with file_lock(self._path):
                if not self._path.exists():
                    return []
                try:
                    raw = json.loads(self._path.read_text(encoding="utf-8"))
                    return [Schedule.from_dict(d) for d in raw]
                except Exception as e:
                    logger.warning("Failed to load schedules from %s: %s", self._path, e)
                    return []

    def save(self, schedules: list[Schedule]) -> None:
        """Persist schedules atomically via temp-file + os.replace."""
        with self._lock:
            with file_lock(self._path):
                self._path.parent.mkdir(parents=True, exist_ok=True)
                payload = json.dumps([s.to_dict() for s in schedules], indent=2)
                # Write to a sibling temp file first; os.replace is atomic when
                # source and destination are on the same filesystem volume.
                fd, tmp_name = tempfile.mkstemp(
                    dir=self._path.parent,
                    prefix=".schedules-",
                    suffix=".tmp",
                )
                try:
                    with os.fdopen(fd, "w", encoding="utf-8") as fh:
                        fh.write(payload)
                    os.replace(tmp_name, self._path)
                except Exception:
                    # Best-effort cleanup of the temp file on failure.
                    try:
                        os.unlink(tmp_name)
                    except OSError:
                        pass
                    raise
