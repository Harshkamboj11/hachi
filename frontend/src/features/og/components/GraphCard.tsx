import { Icon } from '../../../components/icons/Icon';
import { PendingCard } from '../../../components/ui/PendingCard';
import type { OgNode } from '../../../lib/data/types';
import { EmptyGraph } from './EmptyGraph';
import { GraphPanel } from './GraphPanel';
import { TreePanel } from './TreePanel';
import { ViewToggle } from './ViewToggle';

interface GraphCardProps {
  nodes: OgNode[];
  ogSel: string;
  ogView: 'graph' | 'tree';
  ogHover: string | null;
  /** False until the first load ends (BB-209). */
  loaded: boolean;
  reconnecting: boolean;
  setOgSel: (id: string) => void;
  setOgView: (v: 'graph' | 'tree') => void;
  setOgHover: (id: string | null) => void;
}

/** The object graph card: its header with the view toggle, then the graph, the tree, or the empty state. */
export function GraphCard({
  nodes,
  ogSel,
  ogView,
  ogHover,
  loaded,
  reconnecting,
  setOgSel,
  setOgView,
  setOgHover,
}: GraphCardProps) {
  const isGraph = ogView === 'graph';
  const isTree = ogView === 'tree';

  return (
    <div
      style={{
        flex: '1 1 440px',
        minWidth: 0,
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      {/* panel header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '14px 16px',
          borderBottom: '0.5px solid var(--hachi-line)',
        }}
      >
        <span
          style={{
            color: 'var(--hachi-muted)',
            display: 'inline-flex',
          }}
        >
          <Icon name="network" size={16} />
        </span>
        <span style={{ fontWeight: 500, fontSize: 14, flex: 1 }}>Object graph</span>
        {/* view toggle */}
        <ViewToggle ogView={ogView} setOgView={setOgView} />
      </div>

      {/* Branch empty state copy: disconnected vs. connected-but-empty index */}
      {!loaded ? (
        <PendingCard label="Loading the graph…" />
      ) : nodes.length === 0 ? (
        <EmptyGraph reconnecting={reconnecting} />
      ) : (
        <>
          {/* graph view */}
          {isGraph && (
            <GraphPanel
              nodes={nodes}
              ogSel={ogSel}
              ogHover={ogHover}
              setOgSel={setOgSel}
              setOgHover={setOgHover}
            />
          )}

          {/* tree view */}
          {isTree && <TreePanel nodes={nodes} ogSel={ogSel} setOgSel={setOgSel} />}
        </>
      )}
    </div>
  );
}
