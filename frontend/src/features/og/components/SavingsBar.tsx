import type { OgNode } from '../../../lib/data/types';

interface SavingsBarProps {
  dn: OgNode;
}

/** How much smaller the index pass is than the whole node, as a figure and a bar. */
export function SavingsBar({ dn }: SavingsBarProps) {
  const savedPct = Math.round((1 - dn.index / dn.full) * 100);
  const barWidth = Math.round((dn.index / dn.full) * 100);

  return (
    <div style={{ marginTop: 18 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 12,
          marginBottom: 7,
        }}
      >
        <span style={{ color: 'var(--hachi-muted)' }}>Index-pass vs the whole node</span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            color: 'var(--hachi-success)',
          }}
        >
          {'−'}
          {savedPct}% tokens
        </span>
      </div>
      <div
        style={{
          position: 'relative',
          height: 30,
          borderRadius: 6,
          background: 'var(--hachi-line)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 10,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              color: 'var(--hachi-muted)',
            }}
          >
            vs full: {dn.full} tok
          </span>
        </div>
        <div
          style={{
            width: `${barWidth}%`,
            height: '100%',
            background: 'var(--hachi-brand)',
            display: 'grid',
            placeItems: 'center',
            minWidth: 52,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              color: 'var(--hachi-canvas)',
              fontWeight: 500,
            }}
          >
            {dn.index}
          </span>
        </div>
      </div>
    </div>
  );
}
