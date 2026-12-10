// SkillCard: one installed skill in the library.

import { useState, useEffect, useRef } from 'react';
import { useStore } from '../../../lib/store/store';
import { Icon } from '../../../components/icons/Icon';
import type { Skill } from '../../../lib/data/types';

// ---- local hover-state helpers (not in store) ----------------
export function SkillCard({ sk, operator }: { sk: Skill; operator: boolean }) {
  const removeSkill = useStore((s) => s.removeSkill);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const confirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    },
    [],
  );
  function handleRemoveClick() {
    if (!confirmRemove) {
      setConfirmRemove(true);
      confirmTimerRef.current = setTimeout(() => setConfirmRemove(false), 4000);
      return;
    }
    if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    setConfirmRemove(false);
    removeSkill(sk.id);
  }

  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 14,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
      }}
    >
      {/* header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ color: 'var(--hachi-ink)', display: 'inline-flex' }}>
          <Icon name={sk.icon} size={18} />
        </span>
        <span style={{ fontWeight: 500, fontSize: 15, flex: 1 }}>{sk.name}</span>
        {operator && (
          <button
            type="button"
            className="hachi-ghost-icon-btn-bg"
            disabled
            aria-disabled="true"
            title="Skill editing is coming soon"
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--hachi-muted)',
              cursor: 'not-allowed',
              opacity: 0.5,
              display: 'inline-flex',
              padding: 4,
              borderRadius: 6,
              transition: 'background var(--dur-fast) var(--ease)',
            }}
            aria-label={`Edit ${sk.name} (coming soon)`}
          >
            <Icon name="pencil" size={15} />
          </button>
        )}
      </div>

      {/* description */}
      <div style={{ fontSize: 13, color: 'var(--hachi-muted)', lineHeight: '20px' }}>{sk.desc}</div>

      {/* usage row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 12,
          color: 'var(--hachi-muted)',
          marginTop: 2,
        }}
      >
        <span>
          used {sk.uses} · {sk.lastUsed}
        </span>
        {sk.stale && (
          <button
            type="button"
            className="hachi-underline-on-hover"
            onClick={handleRemoveClick}
            onBlur={() => setConfirmRemove(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && confirmRemove) {
                e.stopPropagation();
                setConfirmRemove(false);
              }
            }}
            aria-label={
              confirmRemove
                ? `Confirm remove ${sk.name} skill`
                : `Remove ${sk.name} skill (not used in 90 days)`
            }
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--hachi-danger)',
              font: '500 12px var(--font-body)',
              cursor: 'pointer',
              padding: 0,
              textDecoration: confirmRemove ? 'underline' : undefined,
              transition: 'text-decoration var(--dur-fast) var(--ease)',
            }}
          >
            {confirmRemove ? 'Click again to confirm removal' : 'not used in 90 days. Remove?'}
          </button>
        )}
      </div>
    </div>
  );
}
