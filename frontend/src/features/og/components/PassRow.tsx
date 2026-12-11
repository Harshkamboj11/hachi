interface PassRowProps {
  label: string;
  tokens: number;
  note: string;
  color: string;
  /** The index pass, which Hachi always reads, is drawn in the brand color. */
  first?: boolean;
}

/** One of the three reading passes: its name, its token cost, and when Hachi reads it. */
export function PassRow({ label, tokens, note, color, first = false }: PassRowProps) {
  return (
    <div
      style={{
        border: first ? '0.5px solid var(--hachi-brand)' : '0.5px solid var(--hachi-line)',
        borderRadius: 10,
        padding: '12px 13px',
        background: first ? 'var(--hachi-brand-tint)' : 'var(--hachi-canvas)',
      }}
    >
      <div
        style={{
          fontSize: 12,
          color: 'var(--hachi-muted)',
          marginBottom: 3,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 500,
          fontSize: 21,
          color,
        }}
      >
        {tokens}
        <span
          style={{
            fontSize: 12,
            color: 'var(--hachi-muted)',
            fontWeight: 400,
          }}
        >
          {' '}
          tok
        </span>
      </div>
      <div
        style={{
          fontSize: 12.5,
          color: 'var(--hachi-muted)',
          marginTop: 4,
        }}
      >
        {note}
      </div>
    </div>
  );
}
