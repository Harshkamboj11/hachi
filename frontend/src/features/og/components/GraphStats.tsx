import type { OgNode } from '../../../lib/data/types';
import { StatCard } from './StatCard';

interface GraphStatsProps {
  nodes: OgNode[];
}

/** The four stat cards: node count, full size, index-pass cost, and tokens avoided. */
export function GraphStats({ nodes }: GraphStatsProps) {
  // computed stats
  const totalFull = nodes.reduce((a, n) => a + n.full, 0);
  const totalIndex = nodes.reduce((a, n) => a + n.index, 0);
  const ogStats = {
    nodes: nodes.length,
    fullK: (totalFull / 1000).toFixed(1) + 'K',
    indexCost: totalIndex,
    // guard against NaN when ogNodes is empty (totalFull === 0)
    avoidedPct: totalFull > 0 ? Math.round((1 - totalIndex / totalFull) * 100) + '%' : '0%',
  };

  return (
    <div
      className="hachi-og-stat-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 12,
      }}
    >
      <StatCard icon="network" label="Nodes" value={ogStats.nodes} />
      <StatCard icon="hash" label="If fully loaded" value={ogStats.fullK} />
      <StatCard
        icon="zap"
        label="Index-pass cost"
        value={ogStats.indexCost}
        valueColor="var(--hachi-trust)"
      />
      <StatCard
        icon="sparkles"
        label="Tokens avoided"
        value={ogStats.avoidedPct}
        valueColor="var(--hachi-success)"
      />
    </div>
  );
}
