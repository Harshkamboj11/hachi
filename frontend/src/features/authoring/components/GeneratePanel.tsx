import type { ReactNode } from 'react';
import { Icon } from '../../../components/icons/Icon';
import type { PatchDraft } from '../usePatchDraft';

interface GeneratePanelProps {
  draft: PatchDraft;
  hasTarget: boolean;
  /** The patch summary, shown under the prompt. */
  children: ReactNode;
}

/** Describe a change, generate a patch for it, and see why generating failed. */
export function GeneratePanel({ draft, hasTarget, children }: GeneratePanelProps) {
  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 16,
        padding: 18,
      }}
    >
      {/* Panel header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 13,
        }}
      >
        <span style={{ color: 'var(--hachi-brand)', display: 'inline-flex' }}>
          <Icon name="sparkles" size={16} />
        </span>
        <span style={{ fontWeight: 500, fontSize: 14 }}>Generate patch</span>
      </div>

      {/* Prompt row */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <input
          value={draft.prompt}
          onChange={(e) => draft.setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) void draft.generate();
          }}
          aria-label="Describe the change you want"
          style={{
            flex: 1,
            minWidth: 0,
            height: 38,
            padding: '0 12px',
            border: '0.5px solid var(--hachi-line)',
            borderRadius: 10,
            background: 'var(--hachi-canvas)',
            font: 'inherit',
            fontSize: 13,
            color: 'var(--hachi-ink)',
            outline: 'none',
          }}
          placeholder="Describe the change you want…"
        />
        <button
          className="hachi-mcp-submit-btn"
          onClick={() => void draft.generate()}
          disabled={draft.isGenerating || !hasTarget || !draft.prompt.trim()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            height: 38,
            padding: '0 14px',
            borderRadius: 10,
            border: '0.5px solid transparent',
            font: '500 13px var(--font-body)',
            transition: 'background var(--dur-fast) var(--ease)',
            flexShrink: 0,
          }}
        >
          <Icon name="sparkles" size={14} />
          {draft.isGenerating ? 'Generating…' : 'Generate'}
        </button>
      </div>

      {/* Inline generate error */}
      {draft.error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            marginBottom: 12,
            background: 'rgba(192,57,43,0.10)',
            border: '0.5px solid var(--hachi-danger)',
            borderRadius: 10,
            fontSize: 13,
            color: 'var(--hachi-danger)',
          }}
        >
          <Icon name="x" size={14} />
          {draft.error}
          <button
            onClick={draft.dismissError}
            aria-label="Dismiss"
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              color: 'var(--hachi-danger)',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <Icon name="x" size={12} />
          </button>
        </div>
      )}

      {children}
    </div>
  );
}
