import { Icon } from '../../../components/icons/Icon';
import type { OgNode } from '../../../lib/data/types';
import { NodeChip } from './NodeChip';

interface ConnectionsCardProps {
  dn: OgNode;
  nodes: OgNode[];
  setOgSel: (id: string) => void;
}

/** The nodes the selected node depends on, and the nodes that use it. */
export function ConnectionsCard({ dn, nodes, setOgSel }: ConnectionsCardProps) {
  const nodeById = (id: string) => nodes.find((n) => n.id === id);

  const deps = (dn.deps ?? []).map((d) => nodeById(d)).filter((d): d is OgNode => Boolean(d));

  const usedBy = nodes.filter((n) => (n.deps ?? []).includes(dn.id));

  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 16,
        padding: 18,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <span style={{ color: 'var(--hachi-muted)', display: 'inline-flex' }}>
          <Icon name="network" size={16} />
        </span>
        <span style={{ fontWeight: 500, fontSize: 14 }}>Connections</span>
      </div>

      <div
        style={{
          fontSize: 12,
          color: 'var(--hachi-muted)',
          marginBottom: 9,
        }}
      >
        Depends on
      </div>

      {deps.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {deps.map((d) => (
            <NodeChip key={d.id} node={d} showIndex setOgSel={setOgSel} />
          ))}
        </div>
      ) : (
        <div style={{ fontSize: 13, color: 'var(--hachi-muted)' }}>
          Leaf node with no dependencies. Cheapest to load.
        </div>
      )}

      {usedBy.length > 0 && (
        <>
          <div
            style={{
              fontSize: 12,
              color: 'var(--hachi-muted)',
              margin: '14px 0 9px',
            }}
          >
            Used by
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {usedBy.map((u) => (
              <NodeChip key={u.id} node={u} setOgSel={setOgSel} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
