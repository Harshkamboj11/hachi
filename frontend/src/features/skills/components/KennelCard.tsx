// KennelCard: one skill pack you can add from the kennel.

import { useStore } from '../../../lib/store/store';
import { Icon } from '../../../components/icons/Icon';
import type { KennelItem } from '../../../lib/data/types';

export function KennelCard({ k }: { k: KennelItem }) {
  const addSkill = useStore((s) => s.addSkill);

  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 14,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {/* header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <span style={{ color: 'var(--hachi-trust)', display: 'inline-flex' }}>
          <Icon name={k.icon} size={17} />
        </span>
        <span style={{ fontWeight: 500, fontSize: 14 }}>{k.name}</span>
      </div>

      {/* description */}
      <div
        style={{
          fontSize: 12,
          color: 'var(--hachi-muted)',
          lineHeight: '19px',
          flex: 1,
        }}
      >
        {k.desc}
      </div>

      {/* add button */}
      <button
        className="hachi-kennel-add-btn"
        onClick={() => addSkill(k.id)}
        style={{
          height: 32,
          borderRadius: 10,
          border: '0.5px solid var(--hachi-line)',
          color: 'var(--hachi-ink)',
          font: '500 13px var(--font-body)',
          cursor: 'pointer',
          transition: 'background var(--dur-fast) var(--ease)',
        }}
      >
        Add
      </button>
    </div>
  );
}
