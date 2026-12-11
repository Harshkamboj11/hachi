import { Icon } from '../../../components/icons/Icon';

interface EmptyGraphProps {
  reconnecting: boolean;
}

/** Shown in place of the graph when there are no nodes: disconnected, or an empty index. */
export function EmptyGraph({ reconnecting }: EmptyGraphProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: '56px 32px',
        color: 'var(--hachi-muted)',
        textAlign: 'center',
      }}
    >
      <span style={{ opacity: 0.4 }}>
        <Icon name="network" size={32} />
      </span>
      {reconnecting ? (
        <>
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--hachi-ink)' }}>
            Not connected
          </div>
          <div style={{ fontSize: 13, maxWidth: 320, lineHeight: '20px' }}>
            Connect to a running Hachi gateway. The .og graph will populate once the gateway is
            reachable.
          </div>
        </>
      ) : (
        <>
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--hachi-ink)' }}>
            Skill index is empty
          </div>
          <div style={{ fontSize: 13, maxWidth: 320, lineHeight: '20px' }}>
            The gateway is connected but no .og skills have been indexed yet. Run a task or trigger
            a skill index build to populate the graph.
          </div>
        </>
      )}
    </div>
  );
}
