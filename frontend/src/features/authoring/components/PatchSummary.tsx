import { Icon } from '../../../components/icons/Icon';

interface PatchSummaryProps {
  target: string;
  applied: boolean;
  hasDiff: boolean;
  addCount: number;
  delCount: number;
  onRevert: () => void;
  onReject: () => void;
  onApply: () => void;
}

/** The patch's size and its actions: Reject and Apply, or Revert once it's applied. */
export function PatchSummary({
  target,
  applied,
  hasDiff,
  addCount,
  delCount,
  onRevert,
  onReject,
  onApply,
}: PatchSummaryProps) {
  return (
    <>
      {/* Patch summary row: only shown when a diff exists */}
      {(hasDiff || applied) && (
        <div
          style={{
            display: 'flex',
            // Without room for both, the actions take their own line (BB-204).
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 12,
            padding: '12px 14px',
            background: 'var(--hachi-cream)',
            border: '0.5px solid var(--hachi-line)',
            borderRadius: 10,
          }}
        >
          {/* Applied badge */}
          {applied && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'var(--hachi-success-tint)',
                color: 'var(--hachi-success-fg)',
                fontSize: 12,
                fontWeight: 500,
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: 'var(--hachi-success)',
                }}
              />
              applied
            </span>
          )}

          {/* Derived diff summary */}
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 13,
              color: 'var(--hachi-muted)',
              minWidth: 0,
              overflowWrap: 'anywhere',
            }}
          >
            {hasDiff ? `+${addCount} −${delCount} lines · ${target ?? ''}` : (target ?? '')}
          </span>

          {/* Action buttons */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            {applied ? (
              <button
                onClick={onRevert}
                className="hachi-ghost-icon-btn-bg"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  height: 34,
                  padding: '0 13px',
                  borderRadius: 10,
                  border: '0.5px solid var(--hachi-line)',
                  background: 'var(--hachi-canvas)',
                  color: 'var(--hachi-ink)',
                  font: '500 13px var(--font-body)',
                  cursor: 'pointer',
                  transition: 'background var(--dur-fast) var(--ease)',
                }}
              >
                <Icon name="refresh" size={13} />
                Revert
              </button>
            ) : (
              <>
                <button
                  className="hachi-cancel-btn"
                  onClick={onReject}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    height: 34,
                    padding: '0 13px',
                    borderRadius: 10,
                    border: '1px solid var(--hachi-trust)',
                    color: 'var(--hachi-trust)',
                    font: '500 13px var(--font-body)',
                    cursor: 'pointer',
                    transition: 'background var(--dur-fast) var(--ease)',
                  }}
                >
                  <Icon name="x" size={13} />
                  Reject
                </button>
                <button
                  className="hachi-mcp-submit-btn"
                  onClick={onApply}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    height: 34,
                    padding: '0 13px',
                    borderRadius: 10,
                    border: '0.5px solid transparent',
                    font: '500 13px var(--font-body)',
                    cursor: 'pointer',
                    transition: 'background var(--dur-fast) var(--ease)',
                  }}
                >
                  <Icon name="check" size={13} />
                  Apply patch
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Post-apply confirmation line */}
      {applied && (
        <div
          style={{
            marginTop: 11,
            fontSize: 12.5,
            color: 'var(--hachi-success-fg)',
            display: 'flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <Icon name="check" size={14} />
          Written to ~/.hachi/skills/{target} &middot; skill re-indexed
        </div>
      )}
    </>
  );
}
