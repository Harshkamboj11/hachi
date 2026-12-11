import type React from 'react';
import { Icon } from '../../../components/icons/Icon';
import type { OgNode } from '../../../lib/data/types';
import { OG_COLOR, OG_KIND_ICON } from '../nodeKinds';

interface GraphNodeProps {
  node: OgNode;
  at: { x: number; y: number };
  radius: number;
  selected: boolean;
  /** False when another node is hovered, focused, or selected and this one isn't its neighbor. */
  lit: boolean;
  setOgSel: (id: string) => void;
  setOgHover: (id: string | null) => void;
  onKeyDown: (e: React.KeyboardEvent, nodeId: string) => void;
}

/** One node of the graph: a circle sized by its full tokens, its index tokens, kind, and name. */
export function GraphNode({
  node: n,
  at: p,
  radius: r,
  selected: sel,
  lit,
  setOgSel,
  setOgHover,
  onKeyDown,
}: GraphNodeProps) {
  const color = OG_COLOR[n.kind] ?? 'var(--hachi-muted)';
  const nameY = p.y + r + 13;

  return (
    <g
      data-id={n.id}
      tabIndex={0}
      role="button"
      aria-label={`${n.name} (${n.kind}): index ${n.index} tokens, full ${n.full} tokens${sel ? ', selected' : ''}`}
      aria-pressed={sel}
      style={{ cursor: 'pointer', outline: 'none' }}
      onClick={() => setOgSel(n.id)}
      onMouseEnter={() => setOgHover(n.id)}
      onMouseLeave={() => setOgHover(null)}
      onFocus={() => setOgHover(n.id)}
      onBlur={() => setOgHover(null)}
      onKeyDown={(e) => onKeyDown(e, n.id)}
    >
      {/* focus ring: visible when keyboard-focused */}
      <circle
        cx={p.x}
        cy={p.y}
        r={r + 9}
        fill="none"
        stroke="var(--hachi-brand)"
        strokeWidth={2}
        opacity={0}
        className="og-focus-ring"
        style={{ pointerEvents: 'none' }}
      />
      {/* selection glow ring */}
      <circle cx={p.x} cy={p.y} r={r + 6} fill={color} opacity={sel ? 0.18 : 0} />
      {/* node circle */}
      <circle
        cx={p.x}
        cy={p.y}
        r={r}
        fill="var(--hachi-surface)"
        stroke={color}
        strokeWidth={sel ? 2.5 : 1.6}
        opacity={lit ? 1 : 0.35}
        style={sel ? { filter: `drop-shadow(0 0 7px ${color})` } : undefined}
      />
      {/* index token count */}
      <text
        x={p.x}
        y={p.y + 4}
        textAnchor="middle"
        fontSize={11}
        fontWeight={500}
        fill={color}
        opacity={lit ? 1 : 0.4}
        style={{ fontFamily: 'var(--font-mono)', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        {n.index}
      </text>
      {/* WCAG 1.4.1: node kind is currently color-only (amber/slate/navy);
          this small badge repeats it as a shape so it doesn't rely on hue alone. */}
      <g
        transform={`translate(${p.x + r * 0.5}, ${p.y - r * 0.5 - 6})`}
        style={{ pointerEvents: 'none' }}
        opacity={lit ? 1 : 0.4}
        aria-hidden="true"
      >
        <circle r={7} fill="var(--hachi-surface)" stroke={color} strokeWidth={1} />
        <g transform="translate(-5, -5)">
          <Icon name={OG_KIND_ICON[n.kind] ?? 'file'} size={10} style={{ color }} />
        </g>
      </g>
      {/* label below node */}
      <text
        x={p.x}
        y={nameY}
        textAnchor="middle"
        fontSize={13}
        fill="var(--hachi-ink)"
        opacity={lit ? 1 : 0.4}
        style={{ fontFamily: 'var(--font-body)', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        {n.name.replace('.og', '')}
      </text>
    </g>
  );
}
