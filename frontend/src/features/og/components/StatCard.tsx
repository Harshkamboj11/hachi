import { Icon } from '../../../components/icons/Icon';

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  valueColor?: string;
}

/** One figure about the whole graph, under an icon and a label. */
export function StatCard({ icon, label, value, valueColor }: StatCardProps) {
  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 14,
        padding: 15,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          fontSize: 12,
          color: 'var(--hachi-muted)',
          marginBottom: 9,
        }}
      >
        <Icon name={icon} size={14} />
        {label}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 500,
          fontSize: 24,
          fontVariantNumeric: 'tabular-nums',
          color: valueColor ?? 'var(--hachi-ink)',
        }}
      >
        {value}
      </div>
    </div>
  );
}
