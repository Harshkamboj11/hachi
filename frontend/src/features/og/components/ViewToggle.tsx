import type React from 'react';

interface ViewToggleProps {
  ogView: 'graph' | 'tree';
  setOgView: (v: 'graph' | 'tree') => void;
}

/** Switches the panel between the graph and the tree. */
export function ViewToggle({ ogView, setOgView }: ViewToggleProps) {
  const isGraph = ogView === 'graph';
  const isTree = ogView === 'tree';

  const tabBtnStyle = (active: boolean): React.CSSProperties => ({
    height: 28,
    padding: '0 13px',
    border: 'none',
    borderRadius: 6,
    font: '500 12px var(--font-body)',
    cursor: 'pointer',
    background: active ? 'var(--hachi-surface)' : 'transparent',
    color: active ? 'var(--hachi-ink)' : 'var(--hachi-muted)',
    transition: 'background var(--dur-fast) var(--ease)',
  });

  return (
    <div
      style={{
        display: 'inline-flex',
        background: 'var(--hachi-cream)',
        borderRadius: 8,
        padding: 2,
      }}
    >
      <button onClick={() => setOgView('graph')} style={tabBtnStyle(isGraph)}>
        Graph
      </button>
      <button onClick={() => setOgView('tree')} style={tabBtnStyle(isTree)}>
        Tree
      </button>
    </div>
  );
}
