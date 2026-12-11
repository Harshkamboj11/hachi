import { Icon } from '../../../components/icons/Icon';
import type { OgNode } from '../../../lib/data/types';
import { OG_KIND_ICON } from '../nodeKinds';

interface TreePanelProps {
  nodes: OgNode[];
  ogSel: string;
  setOgSel: (id: string) => void;
}

/** Every node as a list, indented by kind, with its full size. */
export function TreePanel({ nodes, ogSel, setOgSel }: TreePanelProps) {
  const depthOf = (kind: string) => (kind === 'root' ? 0 : kind === 'skill' ? 1 : 2);

  return (
    <div style={{ padding: 12 }}>
      {nodes.map((n) => {
        const isSel = ogSel === n.id;

        return (
          <div
            key={n.id}
            className="hachi-og-tree-row"
            role="button"
            tabIndex={0}
            aria-current={isSel ? 'true' : undefined}
            onClick={() => setOgSel(n.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setOgSel(n.id);
              }
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginLeft: depthOf(n.kind) * 16,
              padding: '8px 14px',
              cursor: 'pointer',
              borderRadius: 8,
              background: isSel ? 'var(--hachi-cream)' : undefined,
              transition: 'background var(--dur-fast) var(--ease)',
            }}
          >
            <span style={{ color: 'var(--hachi-muted)', display: 'inline-flex' }}>
              <Icon name={OG_KIND_ICON[n.kind] ?? 'file'} size={13} />
            </span>
            {/* BB-210: a long name ends in an ellipsis, so the token count stays in view. */}
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12.5,
                flex: 1,
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {n.name}
            </span>
            <span style={{ fontSize: 12, color: 'var(--hachi-muted)' }}>{n.full}t</span>
          </div>
        );
      })}
    </div>
  );
}
