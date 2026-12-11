import type React from 'react';
import { useMemo } from 'react';
import type { OgNode } from '../../../lib/data/types';
import { GRAPH_H, GRAPH_W, computeFocusedLayout, rOf } from '../layout';
import { GraphLegend } from './GraphLegend';
import { GraphNode } from './GraphNode';

interface GraphPanelProps {
  nodes: OgNode[];
  ogSel: string;
  ogHover: string | null;
  setOgSel: (id: string) => void;
  setOgHover: (id: string | null) => void;
}

/** The focused dependency graph around the selected node, with its legend. */
export function GraphPanel({ nodes, ogSel, ogHover, setOgSel, setOgHover }: GraphPanelProps) {
  // clamp to 1 so rOf never divides by zero (avoids NaN radius when all full===0)
  const maxFull = Math.max(1, ...nodes.map((n) => n.full));

  // Focused three-tier layout around the selected node; re-centers when the
  // selection changes (click a node to focus on it), but not on hover.
  const { pos, shown, edges } = useMemo(() => computeFocusedLayout(nodes, ogSel), [nodes, ogSel]);

  const nodeById = (id: string) => shown.find((n) => n.id === id) ?? nodes.find((n) => n.id === id);

  // ordered flat list (left-to-right, then top-down) for arrow-key navigation
  const orderedIds = shown
    .slice()
    .sort(
      (a, b) =>
        (pos[a.id]?.x ?? 0) - (pos[b.id]?.x ?? 0) || (pos[a.id]?.y ?? 0) - (pos[b.id]?.y ?? 0),
    )
    .map((n) => n.id);

  const active = ogHover ?? ogSel;

  const isLit = (id: string): boolean => {
    if (!ogHover && !ogSel) return true;
    return (
      id === active ||
      edges.some(([a, b]) => (a === active && b === id) || (b === active && a === id))
    );
  };

  function handleNodeKeyDown(e: React.KeyboardEvent, nodeId: string) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOgSel(nodeId);
      return;
    }
    const idx = orderedIds.indexOf(nodeId);
    if (idx === -1) return; // node not in the ordered list (unknown kind), so bail
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = orderedIds[idx + 1];
      if (next) {
        setOgSel(next);
        // move focus to the next node's <g> via the SVG foreignObject workaround
        const svgEl = (e.currentTarget as SVGElement).closest('svg');
        if (svgEl) {
          const gEls = svgEl.querySelectorAll<SVGGElement>('g[tabindex="0"]');
          const nextEl = Array.from(gEls).find((g) => g.getAttribute('data-id') === next);
          nextEl?.focus();
        }
      }
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = orderedIds[idx - 1];
      if (prev) {
        setOgSel(prev);
        const svgEl = (e.currentTarget as SVGElement).closest('svg');
        if (svgEl) {
          const gEls = svgEl.querySelectorAll<SVGGElement>('g[tabindex="0"]');
          const prevEl = Array.from(gEls).find((g) => g.getAttribute('data-id') === prev);
          prevEl?.focus();
        }
      }
    }
  }

  return (
    <div style={{ padding: '8px 8px 0' }}>
      <svg
        viewBox={`0 0 ${GRAPH_W} ${GRAPH_H}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        aria-label="ObjectGraph dependency diagram"
        role="img"
      >
        <defs>
          <marker id="ogarrow" markerWidth={7} markerHeight={7} refX={6} refY={3.5} orient="auto">
            <path d="M0 0 L7 3.5 L0 7 z" fill="var(--hachi-line)" />
          </marker>
          <marker
            id="ogarrowOn"
            markerWidth={7.5}
            markerHeight={7.5}
            refX={6}
            refY={3.5}
            orient="auto"
          >
            <path d="M0 0 L7 3.5 L0 7 z" fill="var(--hachi-trust)" />
          </marker>
        </defs>

        {/* edges */}
        {edges.map(([a, b], i) => {
          const pa = pos[a];
          const pb = pos[b];
          const na = nodeById(a);
          const nb = nodeById(b);
          if (!pa || !pb || !na || !nb) return null;
          const ra = rOf(na, maxFull);
          const rb = rOf(nb, maxFull);
          const x1 = pa.x + ra;
          const x2 = pb.x - rb;
          const mx = (x1 + x2) / 2;
          const act = active && (a === active || b === active);
          const d = `M ${x1} ${pa.y} C ${mx} ${pa.y}, ${mx} ${pb.y}, ${x2} ${pb.y}`;
          return (
            <path
              key={'e' + i}
              d={d}
              fill="none"
              stroke={act ? 'var(--hachi-trust)' : 'var(--hachi-line)'}
              strokeWidth={act ? 2.2 : 1.3}
              opacity={active && !act ? 0.22 : 0.9}
              strokeLinecap="round"
              strokeDasharray={act ? '5 4' : '0'}
              markerEnd={act ? 'url(#ogarrowOn)' : 'url(#ogarrow)'}
              style={act ? { animation: 'ogflow .7s linear infinite' } : undefined}
            />
          );
        })}

        {/* nodes */}
        {shown.map((n) => {
          const p = pos[n.id];
          if (!p) return null;
          return (
            <GraphNode
              key={n.id}
              node={n}
              at={p}
              radius={rOf(n, maxFull)}
              selected={ogSel === n.id}
              lit={isLit(n.id)}
              setOgSel={setOgSel}
              setOgHover={setOgHover}
              onKeyDown={handleNodeKeyDown}
            />
          );
        })}
      </svg>

      {/* legend */}
      <GraphLegend />
    </div>
  );
}
