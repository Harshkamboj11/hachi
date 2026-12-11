// FinishedRow: one task in the Home screen's "Finished recently" list.

import { Icon } from '../../../components/icons/Icon';
import { fmtUSD } from '../../../lib/ui/format';

interface FinishedRowProps {
  item: {
    id: number;
    title: string;
    note: string;
    when: string;
    cost: number;
  };
}

export function FinishedRow({ item: f }: FinishedRowProps) {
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
      <span style={{ color: 'var(--hachi-success)', display: 'inline-flex' }}>
        <Icon name="circle-check" size={17} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, fontSize: '14px' }}>{f.title}</div>
        <div style={{ fontSize: '12px', color: 'var(--hachi-muted)', marginTop: '2px' }}>
          {f.note} · {f.when}
        </div>
      </div>
      <span
        style={{
          fontSize: '12px',
          color: 'var(--hachi-muted)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {fmtUSD(f.cost)}
      </span>
    </div>
  );
}
