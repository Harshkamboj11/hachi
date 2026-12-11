// RoutineRow: one routine in the Home screen's "On watch" list.

import { Icon } from '../../../components/icons/Icon';
import { fmtUSD } from '../../../lib/ui/format';

interface RoutineRowProps {
  routine: {
    id: number;
    title: string;
    schedule: string;
    next: string;
    cost: number;
  };
}

export function RoutineRow({ routine: w }: RoutineRowProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '14px 16px',
        borderBottom: '0.5px solid var(--hachi-line)',
      }}
    >
      <span style={{ color: 'var(--hachi-trust)', display: 'inline-flex' }}>
        <Icon name="repeat" size={17} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, fontSize: '14px' }}>{w.title}</div>
        <div style={{ fontSize: '12px', color: 'var(--hachi-muted)', marginTop: '2px' }}>
          {w.schedule} · next {w.next}
        </div>
      </div>
      <span
        style={{
          fontSize: '12px',
          color: 'var(--hachi-muted)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {fmtUSD(w.cost)}/run
      </span>
    </div>
  );
}
