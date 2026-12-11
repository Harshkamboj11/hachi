import { Icon } from '../../../components/icons/Icon';

/** Shown in place of the editor when the gateway lists no targets. */
export function NoTargets() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: '64px 32px',
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 16,
        color: 'var(--hachi-muted)',
      }}
    >
      <span style={{ opacity: 0.45 }}>
        <Icon name="folder" size={32} />
      </span>
      <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--hachi-ink)' }}>
        No .og targets found
      </div>
      <div style={{ fontSize: 13, textAlign: 'center', maxWidth: 340 }}>
        Connect to a running Hachi gateway to load your brain, skill, and config targets.
      </div>
    </div>
  );
}
