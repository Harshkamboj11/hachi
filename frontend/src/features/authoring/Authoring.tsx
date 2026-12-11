// ============================================================
// Authoring screen: /authoring
// Edit Hachi's own .og and config files: generate a patch, review the diff,
// then apply or reject it, or edit the source by hand.
// The state lives in the use* hooks next to this file, the parts in ./components.
// ============================================================

import { OgExplainer } from '../../components/ui/OgExplainer';
import { useStore } from '../../lib/store/store';
import type { DiffLine } from '../../lib/data/types';
import { revertAuthoring } from '../../lib/data/domains/authoring';
import { useAuthoringTargets } from './useAuthoringTargets';
import { usePatchDraft } from './usePatchDraft';
import { useSourceEditor } from './useSourceEditor';
import { GeneratePanel } from './components/GeneratePanel';
import { NoTargets } from './components/NoTargets';
import { PatchSummary } from './components/PatchSummary';
import { SaveErrorBanner } from './components/SaveErrorBanner';
import { SourceViewer } from './components/SourceViewer';
import { TargetList } from './components/TargetList';

const AUTHORING_WHY =
  'Pass 1 reads only the index (~30 tokens) to route to the right node. Pass 2 reads dense summaries. Pass 3 reads full content only when needed. Most queries never reach it.';

// ---- Authoring screen ----
export function Authoring() {
  const authTargets = useStore((s) => s.authTargets);
  const authSource = useStore((s) => s.authSource);
  const authSel = useStore((s) => s.authSel);
  const authMode = useStore((s) => s.authMode);
  const authAppliedTarget = useStore((s) => s.authAppliedTarget);
  const authApplied = authAppliedTarget === authSel;

  const selectAuthTarget = useStore((s) => s.selectAuthTarget);
  const setAuthMode = useStore((s) => s.setAuthMode);

  const sourceFetchError = useAuthoringTargets();
  const draft = usePatchDraft(authSel);

  // Compute visible diff lines:
  // If a generated diff exists, show it; otherwise fall back to authSource
  const activeDiff: DiffLine[] = draft.diff !== null ? draft.diff : authSource;
  const isDiff = authMode === 'diff';
  const visibleLines: DiffLine[] = activeDiff.filter(
    (l) => !(authMode === 'source' && l[0] === 'del'),
  );

  // Derive diff summary counts from the active diff
  const addCount = activeDiff.filter((l) => l[0] === 'add').length;
  const delCount = activeDiff.filter((l) => l[0] === 'del').length;
  const hasDiff = addCount > 0 || delCount > 0;

  // Derive plain-text source from authSource for the editor seed.
  // authSource holds DiffLine[] (neutral "" rows when not in diff state).
  const plainSource = authSource.map((l) => l[1]).join('\n');
  const editor = useSourceEditor(authSel, plainSource);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div
        className="hachi-auth-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '0 32px',
          height: 68,
          flexShrink: 0,
          borderBottom: '0.5px solid var(--hachi-line)',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 500,
            fontSize: 22,
            lineHeight: '26px',
          }}
        >
          Authoring
        </h1>
        <span style={{ fontSize: 13, color: 'var(--hachi-muted)' }}>
          edit Hachi's own brain, and review every change first
        </span>
      </div>

      {/* Scrollable body */}
      <div
        className="hachi-scroll hachi-auth-body"
        style={{ flex: 1, overflow: 'auto', padding: '24px 32px 64px' }}
      >
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          {/* E6-T1: .og explainer panel */}
          <OgExplainer
            headline=""
            body={
              <>
                Skills use the{' '}
                <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>.og</strong>{' '}
                format: a 3-pass graph that cuts token usage by up to 70 % vs. loading entire files.
              </>
            }
            whyTooltip={AUTHORING_WHY}
          />

          {/* Lead copy */}
          <div
            style={{
              fontSize: 14,
              color: 'var(--hachi-muted)',
              lineHeight: '22px',
              maxWidth: 740,
              marginBottom: 18,
            }}
          >
            Generate a patch, review the diff, then apply or reject. Nothing is written silently.
            You hold the leash here too.
          </div>

          {/* Empty / loading state when no targets */}
          {authTargets.length === 0 ? (
            <NoTargets />
          ) : (
            /* Two-column layout */
            <div
              className="hachi-auth-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: '260px minmax(0,1fr)',
                gap: 16,
                alignItems: 'start',
              }}
            >
              {/* ---- Left: targets list ---- */}
              <TargetList targets={authTargets} selected={authSel} onSelect={selectAuthTarget} />

              {/* ---- Right: viewer + generate panel ---- */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Diff / Source viewer */}
                <SourceViewer
                  target={authSel}
                  isDiff={isDiff}
                  onModeChange={setAuthMode}
                  editor={editor}
                  lines={visibleLines}
                  fetchError={sourceFetchError}
                  isGenerating={draft.isGenerating}
                />

                {/* Save error banner (edit mode) */}
                {editor.saveError && (
                  <SaveErrorBanner message={editor.saveError} onDismiss={editor.dismissError} />
                )}

                {/* Generate patch panel */}
                <GeneratePanel draft={draft} hasTarget={Boolean(authSel)}>
                  <PatchSummary
                    target={authSel}
                    applied={authApplied}
                    hasDiff={hasDiff}
                    addCount={addCount}
                    delCount={delCount}
                    onRevert={() => {
                      if (authSel) void revertAuthoring(authSel);
                    }}
                    onReject={draft.reject}
                    onApply={draft.apply}
                  />
                </GeneratePanel>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
