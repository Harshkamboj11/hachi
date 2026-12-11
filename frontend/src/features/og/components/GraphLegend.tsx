/** The key under the graph: the color of each node kind, and what label and size mean. */
export function GraphLegend() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '10px 10px 12px',
        fontSize: 11.5,
        color: 'var(--hachi-muted)',
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            background: 'var(--hachi-trust)',
            display: 'inline-block',
          }}
        />
        root (brain)
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            background: '#B5894E',
            display: 'inline-block',
          }}
        />
        skill
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            background: '#8497B8',
            display: 'inline-block',
          }}
        />
        leaf
      </span>
      <span style={{ marginLeft: 'auto' }}>label = index-pass tokens · size = full size</span>
    </div>
  );
}
