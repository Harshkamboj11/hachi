// RunCardHome: one running task on the Home screen, with its status, progress, and spend.

import { statusMeta } from '../../../lib/ui/status';
import { fmtUSD } from '../../../lib/ui/format';

// ---- DoingNow run card ----

interface RunCardHomeProps {
  title: string;
  status: string;
  progress: number;
  meta?: string;
  spent: number;
  budget: number;
  onClick: () => void;
}

export function RunCardHome({
  title,
  status,
  progress,
  meta,
  spent,
  budget,
  onClick,
}: RunCardHomeProps) {
  const sm = statusMeta(status);
  const pct = Math.round(progress * 100);

  return (
    <div
      className="hachi-runcard-home"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: '16px',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '13px',
        cursor: 'pointer',
        transition: 'border-color var(--dur-fast) var(--ease)',
      }}
    >
      {/* title + status pill */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <span style={{ fontWeight: 500, fontSize: '15px' }}>{title}</span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '5px 11px',
            borderRadius: '999px',
            background: sm.bg,
            color: sm.fg,
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: sm.dot,
            }}
          />
          {sm.text}
        </span>
      </div>

      {/* progress bar */}
      <div
        style={{
          height: '4px',
          borderRadius: '999px',
          background: 'var(--hachi-line)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: 'var(--hachi-brand)',
            borderRadius: '999px',
            transition: 'width var(--dur-slow) var(--ease)',
          }}
        />
      </div>

      {/* meta + cost */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '13px',
          color: 'var(--hachi-muted)',
        }}
      >
        <span>{meta}</span>
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>
          spent {fmtUSD(spent)} of {fmtUSD(budget)}
        </span>
      </div>
    </div>
  );
}
