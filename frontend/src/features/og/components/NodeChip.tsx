import { Icon } from '../../../components/icons/Icon';
import type { OgNode } from '../../../lib/data/types';

interface NodeChipProps {
  node: OgNode;
  /** Adds the node's index tokens after its name. */
  showIndex?: boolean;
  setOgSel: (id: string) => void;
}

/** A connected node as a button that moves the selection to it. */
export function NodeChip({ node, showIndex = false, setOgSel }: NodeChipProps) {
  return (
    <button
      className="hachi-og-chip"
      onClick={() => setOgSel(node.id)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        height: 30,
        padding: '0 11px',
        borderRadius: 8,
        border: '0.5px solid var(--hachi-line)',
        background: 'var(--hachi-canvas)',
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
        color: 'var(--hachi-ink)',
        cursor: 'pointer',
        transition: 'background var(--dur-fast) var(--ease)',
      }}
    >
      <Icon name="network" size={12} />
      {node.name}
      {showIndex && (
        <>
          {' '}
          <span style={{ color: 'var(--hachi-muted)' }}>{node.index}t</span>
        </>
      )}
    </button>
  );
}
