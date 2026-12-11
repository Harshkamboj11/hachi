import type { DiffLine } from '../../../lib/data/types';
import { tokenize } from '../ogSyntax';

// ---- diff-line row colors ----
function diffRowStyle(type: '' | 'add' | 'del', isDiff: boolean) {
  if (isDiff && type === 'add') {
    return {
      bg: 'rgba(63,157,107,0.18)',
      gutColor: 'var(--hachi-success-fg)',
      barColor: 'var(--hachi-success)',
    };
  }
  if (isDiff && type === 'del') {
    return {
      bg: 'rgba(192,57,43,0.18)',
      gutColor: 'var(--hachi-danger-fg)',
      barColor: 'var(--hachi-danger)',
    };
  }
  return { bg: 'transparent', gutColor: 'var(--hachi-muted)', barColor: 'transparent' };
}

interface CodeLineProps {
  line: DiffLine;
  /** The line's position among the shown lines, numbered from 0. */
  index: number;
  isDiff: boolean;
}

/** One highlighted line: its number or diff mark, a color bar, and the code. */
export function CodeLine({ line, index, isDiff }: CodeLineProps) {
  const type = line[0];
  const lineText = line[1];
  const { bg, gutColor, barColor } = diffRowStyle(type, isDiff);
  const gutter =
    isDiff && type === 'add' ? '+' : isDiff && type === 'del' ? '−' : String(index + 1);
  const parts = tokenize(lineText);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        background: bg,
        minHeight: 22,
      }}
    >
      {/* Gutter */}
      <span
        style={{
          width: 38,
          flexShrink: 0,
          textAlign: 'right',
          paddingRight: 12,
          fontFamily: 'var(--font-mono)',
          fontSize: 12.5,
          lineHeight: '22px',
          color: gutColor,
          userSelect: 'none',
        }}
      >
        {gutter}
      </span>
      {/* Color bar */}
      <span
        style={{
          width: 3,
          flexShrink: 0,
          alignSelf: 'stretch',
          background: barColor,
        }}
      />
      {/* Code tokens: overflow-hidden, no wrap */}
      <span
        style={{
          flex: 1,
          paddingLeft: 12,
          fontFamily: 'var(--font-mono)',
          fontSize: 12.5,
          lineHeight: '22px',
          color: 'var(--hachi-ink)',
          whiteSpace: 'pre',
          overflow: 'hidden',
        }}
      >
        {parts.map((p, pi) => (
          <span key={pi} style={{ color: p.color }}>
            {p.text}
          </span>
        ))}
      </span>
    </div>
  );
}
