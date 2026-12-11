interface ModeToggleProps {
  isDiff: boolean;
  onChange: (mode: 'diff' | 'source') => void;
}

/** Switches the viewer between the diff and the resulting source. */
export function ModeToggle({ isDiff, onChange }: ModeToggleProps) {
  return (
    <div
      style={{
        display: 'inline-flex',
        background: 'var(--hachi-cream)',
        borderRadius: 8,
        padding: 2,
      }}
    >
      <button
        onClick={() => onChange('diff')}
        title="Show unified diff: added lines (+) and removed lines (−) against the current saved state"
        style={{
          height: 28,
          padding: '0 13px',
          border: 'none',
          borderRadius: 6,
          font: '500 12px var(--font-body)',
          cursor: 'pointer',
          background: isDiff ? 'var(--hachi-surface)' : 'transparent',
          color: isDiff ? 'var(--hachi-ink)' : 'var(--hachi-muted)',
          transition: 'background var(--dur-fast) var(--ease)',
        }}
      >
        Diff
      </button>
      <button
        onClick={() => onChange('source')}
        title="Show the resulting file after the patch is applied. Deleted lines are hidden"
        style={{
          height: 28,
          padding: '0 13px',
          border: 'none',
          borderRadius: 6,
          font: '500 12px var(--font-body)',
          cursor: 'pointer',
          background: !isDiff ? 'var(--hachi-surface)' : 'transparent',
          color: !isDiff ? 'var(--hachi-ink)' : 'var(--hachi-muted)',
          transition: 'background var(--dur-fast) var(--ease)',
        }}
      >
        Source
      </button>
    </div>
  );
}
