import { Icon } from '../../../components/icons/Icon';
import type { OgNode } from '../../../lib/data/types';
import { OG_COLOR, OG_KIND_ICON } from '../nodeKinds';
import { PassRow } from './PassRow';
import { SavingsBar } from './SavingsBar';

interface PassCardProps {
  dn: OgNode;
}

/** The selected node's name and kind, its three reading passes, and what the index pass saves. */
export function PassCard({ dn }: PassCardProps) {
  const kindColor = OG_COLOR[dn.kind] ?? 'var(--hachi-muted)';
  const kindIcon = OG_KIND_ICON[dn.kind] ?? 'file';

  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 16,
        padding: 18,
      }}
    >
      {/* header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 16,
        }}
      >
        <span style={{ color: 'var(--hachi-muted)', display: 'inline-flex' }}>
          <Icon name={kindIcon} size={16} />
        </span>
        {/* BB-210: a long name wraps, so the kind pill keeps its place in the card. */}
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 500,
            fontSize: 14,
            flex: 1,
            minWidth: 0,
            overflowWrap: 'anywhere',
          }}
        >
          {dn.name}
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 10px',
            borderRadius: 999,
            background: 'var(--hachi-cream)',
            color: kindColor,
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: kindColor,
              display: 'inline-block',
            }}
          />
          {dn.kind}
        </span>
      </div>

      <div
        style={{
          fontSize: 13,
          color: 'var(--hachi-muted)',
          marginBottom: 12,
        }}
      >
        Three-pass read
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {/* pass 1: index */}
        <PassRow
          label="1 · Index"
          tokens={dn.index}
          note="Signature + summary. Loaded first, for routing."
          color="var(--hachi-brand)"
          first
        />

        {/* pass 2: dense */}
        <PassRow
          label="2 · Dense"
          tokens={dn.dense}
          note="Compressed body. Loaded when the node is selected."
          color="var(--hachi-working)"
        />

        {/* pass 3: full */}
        <PassRow
          label="3 · Full"
          tokens={dn.full}
          note="Complete source. Loaded only if the task drills in."
          color="var(--hachi-ink)"
        />
      </div>

      {/* savings bar */}
      <SavingsBar dn={dn} />
    </div>
  );
}
