// ============================================================
// Home screen ("Today"): /
// Prototype markup: Hachi Web App.dc.html lines 87–211
// Logic: lines 2189–2201 (renderVals home section)
// Sub-components live in ./components (no entrance animation per contract §2).
// ============================================================

import type { FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useStore } from '../../lib/store/store';
import { Icon } from '../../components/icons/Icon';
import { HachiMark } from '../../components/brand/HachiMark';
import type { Integration } from '../../lib/data/types';
import { ApprovalCard } from './components/ApprovalCard';
import { RunCardHome } from './components/RunCardHome';
import { RoutineRow } from './components/RoutineRow';
import { FinishedRow } from './components/FinishedRow';
import { FirstRunPanel } from './components/FirstRunPanel';
import styles from './Home.module.css';

// ============================================================
// Home component
// ============================================================

export function Home() {
  const navigate = useNavigate();

  // store slices
  const homeInput = useStore((s) => s.homeInput);
  const setHomeInput = useStore((s) => s.setHomeInput);
  const startTask = useStore((s) => s.startTask);
  const approvals = useStore((s) => s.approvals);
  const allowApproval = useStore((s) => s.allowApproval);
  const declineApproval = useStore((s) => s.declineApproval);
  const runs = useStore((s) => s.runs);
  const routines = useStore((s) => s.routines);
  const finished = useStore((s) => s.finished);
  const streaming = useStore((s) => s.streaming);
  const openRun = useStore((s) => s.openRun);
  const sessions = useStore((s) => s.sessions);
  const integrations = useStore((s) => s.integrations);
  const openSetup = useStore((s) => s.openSetup);

  // computed
  const working = runs.some((r) => r.status === 'working') || streaming;
  const hachiText = working ? 'Hachi is working' : 'Hachi is on watch';

  // first-run: no sessions yet
  const isFirstRun = sessions.length === 0;

  // connected integration ids for filtering starters
  const connectedIntegrationIds = new Set<string>(
    integrations
      .filter((i: Integration) => i.status === 'connected' || i.status === 'degraded')
      .map((i: Integration) => i.id),
  );

  const pendingCount = approvals.length;
  const hasPending = pendingCount > 0;
  const pendingCountStr = pendingCount === 1 ? '1 thing' : `${pendingCount} things`;

  const hasDoing = runs.length > 0;
  const noDoing = !hasDoing;

  // home starters; requiredIntegration: null means always show
  const allStarters = [
    {
      label: 'Summarize my inbox',
      icon: 'mail',
      requiredIntegration: 'i1', // Google (Gmail)
      go: () => {
        startTask('Summarize my inbox and flag anything urgent');
        navigate({ to: '/conversation' });
      },
    },
    {
      label: 'Set up a morning briefing',
      icon: 'calendar',
      requiredIntegration: 'i1', // Google (Calendar)
      go: () => {
        startTask('Every weekday at 8, summarize my inbox and message me the urgent ones');
        navigate({ to: '/conversation' });
      },
    },
    {
      label: "Check this week's PRs",
      icon: 'git-branch',
      requiredIntegration: null, // no specific integration required
      go: () => {
        startTask("Summarize this week's pull requests");
        navigate({ to: '/conversation' });
      },
    },
  ];

  // Only show starters whose integration is connected (or has no requirement)
  const starters = allStarters.filter(
    (s) => s.requiredIntegration === null || connectedIntegrationIds.has(s.requiredIntegration),
  );

  function handleHomeSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!homeInput.trim()) return;
    startTask(homeInput);
    navigate({ to: '/conversation' });
  }

  return (
    <div className={styles.root}>
      {/* header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Today</h1>
        <span className={styles.statusText}>{hachiText}</span>
      </div>

      {/* scrollable body */}
      <div className={['hachi-scroll', styles.body].filter(Boolean).join(' ')}>
        <div className={styles.column}>
          {/* ---- Start something ---- */}
          <div className={styles.startCard}>
            <div className={styles.startHeading}>
              <HachiMark size={26} />
              <span className={styles.startTitle}>Start something</span>
            </div>

            <form onSubmit={handleHomeSubmit} className={styles.askForm}>
              <input
                value={homeInput}
                onChange={(e) => setHomeInput(e.target.value)}
                placeholder="Ask Hachi to do something…"
                className={['hachi-home-ask-input', styles.askInput].filter(Boolean).join(' ')}
              />
              <button
                type="submit"
                className={['hachi-ask-hachi-btn', styles.askButton].filter(Boolean).join(' ')}
              >
                <Icon name="arrow-up" size={16} />
                Ask Hachi
              </button>
            </form>

            {/* starter chips */}
            <div className={styles.starterRow}>
              {starters.map((s) => (
                <button
                  type="button"
                  key={s.label}
                  className={['hachi-starter-chip', styles.starterChip].filter(Boolean).join(' ')}
                  onClick={s.go}
                >
                  <span className={styles.starterIcon}>
                    <Icon name={s.icon} size={14} />
                  </span>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* ---- What needs you ---- */}
          {hasPending && (
            <div>
              <div className={styles.needsYouHeading}>
                <span className={styles.leashIcon}>
                  <Icon name="leash" size={17} />
                </span>
                <h2 className={styles.needsYouTitle}>What needs you</h2>
                <span className={styles.needsYouCount}>{pendingCountStr} waiting on the leash</span>
              </div>

              <div className={styles.approvalList}>
                {approvals.slice(0, 3).map((a) => (
                  <ApprovalCard
                    key={a.id}
                    approval={a}
                    onAllow={() => allowApproval(a.id)}
                    onDecline={() => declineApproval(a.id)}
                  />
                ))}
                {approvals.length > 3 && (
                  <button
                    type="button"
                    className="hachi-more-approvals-link"
                    onClick={() => navigate({ to: '/approvals' })}
                  >
                    + {approvals.length - 3} more waiting on the leash →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ---- Doing now ---- */}
          <div>
            <h2 className={styles.sectionTitle}>What Hachi is doing now</h2>

            {hasDoing && (
              <div className={styles.runGrid}>
                {runs.map((r) => (
                  <RunCardHome
                    key={r.id}
                    title={r.title}
                    status={r.status}
                    progress={r.progress}
                    meta={r.meta}
                    spent={r.spent}
                    budget={r.budget}
                    onClick={() => {
                      openRun(r.id, 'home');
                      navigate({ to: '/run' });
                    }}
                  />
                ))}
              </div>
            )}

            {noDoing && !isFirstRun && (
              <div className={styles.nothingRunning}>Nothing running right now.</div>
            )}

            {/* First-run guidance panel */}
            {noDoing && isFirstRun && (
              <FirstRunPanel
                onSetup={openSetup}
                onStart={() => {
                  startTask('Give me a quick tour of what you can do');
                  navigate({ to: '/conversation' });
                }}
              />
            )}
          </div>

          {/* ---- On watch + Finished recently : two columns ---- */}
          <div className={styles.twoColumns}>
            {/* On watch */}
            <div>
              <h2 className={styles.sectionTitle}>On watch</h2>
              <div className={styles.listCard}>
                {routines.length === 0 ? (
                  <div className={styles.emptyNote}>No routines on watch yet.</div>
                ) : (
                  routines.map((w) => <RoutineRow key={w.id} routine={w} />)
                )}
                <button
                  type="button"
                  className={['hachi-ghost-icon-btn-bg', styles.manageRoutinesButton]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => navigate({ to: '/work' })}
                >
                  Manage routines →
                </button>
              </div>
            </div>

            {/* Finished recently */}
            <div>
              <h2 className={styles.sectionTitle}>Finished recently</h2>
              <div className={styles.listCard}>
                {finished.length === 0 ? (
                  <div className={styles.emptyNote}>Nothing finished yet today.</div>
                ) : (
                  finished.map((f) => <FinishedRow key={f.id} item={f} />)
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
