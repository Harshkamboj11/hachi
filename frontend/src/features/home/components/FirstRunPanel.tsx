// FirstRunPanel: the Home screen's welcome, shown before the first session.

import { Icon } from '../../../components/icons/Icon';
import { HachiMark } from '../../../components/brand/HachiMark';

// ---- FirstRunPanel: shown when sessions.length === 0 ----

interface FirstRunPanelProps {
  onStart: () => void;
  onSetup: () => void;
}

export function FirstRunPanel({ onStart, onSetup }: FirstRunPanelProps) {
  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: '16px',
        padding: '28px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '18px',
        textAlign: 'center',
      }}
    >
      <HachiMark size={40} />
      <div>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 500,
            fontSize: '18px',
            marginBottom: '8px',
          }}
        >
          Welcome. Hachi is ready
        </div>
        <div style={{ fontSize: '14px', color: 'var(--hachi-muted)', maxWidth: '380px' }}>
          Give Hachi a task and watch it work. Connect integrations to unlock more capabilities.
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          className="hachi-mcp-submit-btn"
          onClick={onStart}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            height: '42px',
            padding: '0 20px',
            borderRadius: '10px',
            border: '0.5px solid transparent',
            background: 'var(--hachi-brand-hover)',
            color: 'var(--hachi-canvas)',
            font: '500 14px var(--font-body)',
            cursor: 'pointer',
            transition: 'background var(--dur-fast) var(--ease)',
          }}
        >
          <Icon name="arrow-up" size={15} />
          Start your first task
        </button>
        <button
          className="hachi-ghost-icon-btn-bg"
          onClick={onSetup}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            height: '42px',
            padding: '0 20px',
            borderRadius: '10px',
            border: '0.5px solid var(--hachi-line)',
            background: 'var(--hachi-canvas)',
            color: 'var(--hachi-ink)',
            font: '500 14px var(--font-body)',
            cursor: 'pointer',
            transition: 'background var(--dur-fast) var(--ease)',
          }}
        >
          <Icon name="settings" size={15} />
          Connect integrations
        </button>
      </div>
    </div>
  );
}
