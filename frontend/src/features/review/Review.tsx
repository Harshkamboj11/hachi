// ============================================================
// Review screen: /review   (eval loop)
// Lists agent interaction turns; lets the user rate each thumbs-up/down
// with optional notes, wired to:
//   GET  /interactions
//   PUT  /interactions/{id}/rating
// ============================================================

import { useEffect } from 'react';
import { useStore } from '../../lib/store/store';
import { Icon } from '../../components/icons/Icon';
import type { AgentInteraction } from '../../lib/data/types';
import { loadInteractions } from './data';
import { PendingCard } from '../../components/ui/PendingCard';
import { InteractionCard } from './components/InteractionCard';
// ---- main screen ----

export function Review() {
  const interactions = useStore((s) => s.interactions) as AgentInteraction[];
  const loadedReview = useStore((s) => s.loaded.review);

  useEffect(() => {
    void loadInteractions();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* header bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '0 32px',
          height: 68,
          flexShrink: 0,
          borderBottom: '0.5px solid var(--hachi-line)',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 500,
            fontSize: 22,
            lineHeight: '26px',
          }}
        >
          Review
        </h1>
        <span style={{ fontSize: 13, color: 'var(--hachi-muted)' }}>
          rate each turn to improve Hachi
        </span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12, color: 'var(--hachi-muted)' }}>
          {interactions.length} turn{interactions.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* scrollable body */}
      <div
        className="hachi-scroll"
        style={{ flex: 1, overflow: 'auto', padding: '24px 32px 64px' }}
      >
        <div
          style={{
            maxWidth: 880,
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {!loadedReview ? (
            <PendingCard label="Loading interactions…" />
          ) : interactions.length === 0 ? (
            <div
              style={{
                background: 'var(--hachi-surface)',
                border: '0.5px solid var(--hachi-line)',
                borderRadius: 14,
                padding: '48px 24px',
                textAlign: 'center',
                color: 'var(--hachi-muted)',
                fontSize: 14,
              }}
            >
              <div style={{ marginBottom: 8 }}>
                <Icon name="eye" size={28} />
              </div>
              No interactions to review yet. Start a conversation with Hachi.
            </div>
          ) : (
            interactions.map((ix) => <InteractionCard key={ix.id} ix={ix} />)
          )}
        </div>
      </div>
    </div>
  );
}
