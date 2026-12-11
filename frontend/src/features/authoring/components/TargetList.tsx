import { Icon } from '../../../components/icons/Icon';
import type { AuthTarget } from '../../../lib/data/types';

const AUTH_KIND_ICON: Record<AuthTarget['kind'], string> = {
  brain: 'brain',
  config: 'settings',
  skill: 'file-code',
};

interface TargetListProps {
  targets: AuthTarget[];
  selected: string;
  onSelect: (name: string) => void;
}

/** The editable targets, with the selected one marked and a dot on each unsaved one. */
export function TargetList({ targets, selected, onSelect }: TargetListProps) {
  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 16,
        padding: 14,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 13,
          color: 'var(--hachi-muted)',
          marginBottom: 12,
          padding: '0 2px',
        }}
      >
        <Icon name="folder" size={15} />
        Targets
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {targets.map((t) => {
          const isSelected = t.name === selected;

          return (
            <div
              key={t.name}
              className="hachi-auth-target-row"
              role="button"
              tabIndex={0}
              aria-current={isSelected ? 'true' : undefined}
              onClick={() => onSelect(t.name)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(t.name);
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '8px 10px',
                borderRadius: 8,
                cursor: 'pointer',
                background: isSelected ? 'var(--hachi-brand-tint)' : undefined,
                transition: 'background var(--dur-fast) var(--ease)',
              }}
            >
              <span style={{ color: 'var(--hachi-muted)', display: 'inline-flex' }}>
                <Icon name={AUTH_KIND_ICON[t.kind] ?? 'file-code'} size={13} />
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.5,
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {t.name}
              </span>
              {t.dirty && (
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: 'var(--hachi-working)',
                    flexShrink: 0,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
