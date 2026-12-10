// InteractionCard: one agent turn on the review screen, with its rating controls.

import { useState } from 'react';
import { Icon } from '../../../components/icons/Icon';
import { Markdown } from '../../../components/ui/Markdown';
import type { AgentInteraction } from '../../../lib/data/types';
import { rateInteraction } from '../data';
import { extractInjectedAttachments } from '../../../lib/data/domains/chat';
import { fmtUSD, fmtTokens, EMPTY_VALUE } from '../../../lib/ui/format';

// ---- sub-component: a single interaction card ----

export function InteractionCard({ ix }: { ix: AgentInteraction }) {
  const [notesOpen, setNotesOpen] = useState(false);
  const [notesValue, setNotesValue] = useState(ix.notes ?? '');

  async function handleRate(r: 'up' | 'down') {
    await rateInteraction(ix.id, r, notesValue.trim() || undefined);
  }

  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 14,
        padding: 18,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      {/* meta row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 12,
          color: 'var(--hachi-muted)',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontFamily: 'var(--font-mono)' }}>{ix.tsHuman}</span>
        {ix.modelUsed && (
          <>
            <span style={{ opacity: 0.4 }}>·</span>
            <span>{ix.modelUsed}</span>
          </>
        )}
        {ix.tokenCost != null && (
          <>
            <span style={{ opacity: 0.4 }}>·</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>
              {ix.tokenCost != null ? fmtUSD(ix.tokenCost) : EMPTY_VALUE}
            </span>
          </>
        )}
        {ix.tokens != null && (
          <>
            <span style={{ opacity: 0.4 }}>·</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>
              {ix.tokens != null ? fmtTokens(ix.tokens) : EMPTY_VALUE} tok
            </span>
          </>
        )}
        <div style={{ flex: 1 }} />
        {/* current rating badge */}
        {ix.rating === 'up' && (
          <span
            style={{
              color: 'var(--hachi-trust)',
              display: 'inline-flex',
              gap: 4,
              alignItems: 'center',
            }}
          >
            <Icon name="arrow-up" size={13} />
            thumbs up
          </span>
        )}
        {ix.rating === 'down' && (
          <span
            style={{
              color: 'var(--hachi-danger, #c0392b)',
              display: 'inline-flex',
              gap: 4,
              alignItems: 'center',
            }}
          >
            <Icon name="arrow-up" size={13} style={{ transform: 'rotate(180deg)' }} />
            thumbs down
          </span>
        )}
      </div>

      {/* user input */}
      {ix.userInput && (
        <div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--hachi-muted)',
              marginBottom: 4,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            You
          </div>
          <div
            style={{
              background: 'var(--hachi-canvas)',
              border: '0.5px solid var(--hachi-line)',
              borderRadius: 10,
              padding: '10px 14px',
              fontSize: 13,
              color: 'var(--hachi-ink)',
              lineHeight: '20px',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {extractInjectedAttachments(ix.userInput).text}
          </div>
        </div>
      )}

      {/* agent output */}
      {ix.agentOutput && (
        <div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--hachi-muted)',
              marginBottom: 4,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Hachi
          </div>
          <div
            style={{
              background: 'var(--hachi-surface)',
              border: '0.5px solid var(--hachi-line)',
              borderRadius: 10,
              padding: '10px 14px',
              fontSize: 13,
              color: 'var(--hachi-ink)',
              lineHeight: '20px',
              wordBreak: 'break-word',
              maxHeight: 200,
              overflow: 'auto',
            }}
            className="hachi-scroll"
          >
            <Markdown text={ix.agentOutput} />
          </div>
        </div>
      )}

      {/* tool calls + memory hits (string lists) */}
      {(ix.toolCalls.length > 0 || ix.memoryHits.length > 0) && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {ix.toolCalls.map((tc, i) => (
            <span
              key={i}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11,
                color: 'var(--hachi-ink)',
                background: 'var(--hachi-canvas)',
                border: '0.5px solid var(--hachi-line)',
                borderRadius: 6,
                padding: '2px 8px',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <Icon name="terminal" size={11} />
              {tc}
            </span>
          ))}
          {ix.memoryHits.map((mh, i) => (
            <span
              key={i}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11,
                color: 'var(--hachi-trust)',
                background: 'var(--hachi-trust-tint)',
                border: '0.5px solid var(--hachi-trust)',
                borderRadius: 6,
                padding: '2px 8px',
              }}
            >
              <Icon name="memory" size={11} />
              {mh}
            </span>
          ))}
        </div>
      )}

      {/* rating row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
        <button
          type="button"
          className="hachi-rating-btn"
          aria-label="Thumbs up"
          aria-pressed={ix.rating === 'up'}
          onClick={() => void handleRate('up')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            height: 32,
            padding: '0 12px',
            borderRadius: 10,
            border:
              ix.rating === 'up' ? '1px solid var(--hachi-trust)' : '0.5px solid var(--hachi-line)',
            background: ix.rating === 'up' ? 'var(--hachi-trust-tint)' : undefined,
            color: ix.rating === 'up' ? 'var(--hachi-trust)' : 'var(--hachi-muted)',
            font: '500 12px var(--font-body)',
            cursor: 'pointer',
            transition:
              'background var(--dur-fast) var(--ease), border-color var(--dur-fast) var(--ease)',
          }}
        >
          <Icon name="arrow-up" size={13} />
          Good
        </button>

        <button
          type="button"
          className="hachi-rating-btn"
          aria-label="Thumbs down"
          aria-pressed={ix.rating === 'down'}
          onClick={() => void handleRate('down')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            height: 32,
            padding: '0 12px',
            borderRadius: 10,
            border:
              ix.rating === 'down'
                ? '1px solid var(--hachi-danger, #c0392b)'
                : '0.5px solid var(--hachi-line)',
            background:
              ix.rating === 'down'
                ? 'color-mix(in srgb, var(--hachi-danger, #c0392b) 10%, transparent)'
                : undefined,
            color: ix.rating === 'down' ? 'var(--hachi-danger, #c0392b)' : 'var(--hachi-muted)',
            font: '500 12px var(--font-body)',
            cursor: 'pointer',
            transition:
              'background var(--dur-fast) var(--ease), border-color var(--dur-fast) var(--ease)',
          }}
        >
          <Icon name="arrow-up" size={13} style={{ transform: 'rotate(180deg)' }} />
          Poor
        </button>

        {/* notes toggle */}
        <button
          type="button"
          onClick={() => setNotesOpen((v) => !v)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            height: 32,
            padding: '0 12px',
            borderRadius: 10,
            border: '0.5px solid var(--hachi-line)',
            background: notesOpen ? 'var(--hachi-cream)' : 'var(--hachi-canvas)',
            color: 'var(--hachi-muted)',
            font: '12px var(--font-body)',
            cursor: 'pointer',
          }}
          aria-expanded={notesOpen}
        >
          <Icon name="pencil" size={12} />
          {ix.notes ? 'Edit note' : 'Add note'}
        </button>

        {ix.notes && !notesOpen && (
          <span
            style={{
              fontSize: 12,
              color: 'var(--hachi-muted)',
              fontStyle: 'italic',
              flex: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {ix.notes}
          </span>
        )}
      </div>

      {/* notes input */}
      {notesOpen && (
        <div style={{ display: 'flex', gap: 8 }}>
          <textarea
            value={notesValue}
            onChange={(e) => setNotesValue(e.target.value)}
            placeholder="Add a note about this turn…"
            aria-label="Add a note about this turn"
            rows={2}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 10,
              border: '0.5px solid var(--hachi-line)',
              background: 'var(--hachi-canvas)',
              color: 'var(--hachi-ink)',
              font: '13px var(--font-body)',
              resize: 'vertical',
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={() => {
              // Save with the current rating (or "up" if unrated) + note.
              void rateInteraction(ix.id, ix.rating ?? 'up', notesValue.trim() || undefined);
              setNotesOpen(false);
            }}
            style={{
              height: 36,
              padding: '0 14px',
              borderRadius: 10,
              border: '1px solid var(--hachi-trust)',
              background: 'var(--hachi-trust-tint)',
              color: 'var(--hachi-trust)',
              font: '500 13px var(--font-body)',
              cursor: 'pointer',
              alignSelf: 'flex-start',
              marginTop: 1,
            }}
          >
            Save
          </button>
        </div>
      )}
    </div>
  );
}
