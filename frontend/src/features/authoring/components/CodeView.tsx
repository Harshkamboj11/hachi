import { Icon } from '../../../components/icons/Icon';
import type { DiffLine } from '../../../lib/data/types';
import { CodeLine } from './CodeLine';

interface CodeViewProps {
  lines: DiffLine[];
  isDiff: boolean;
  fetchError: string | null;
  isGenerating: boolean;
}

/** The read-only code: the fetch error, a placeholder, or the highlighted lines. */
export function CodeView({ lines, isDiff, fetchError, isGenerating }: CodeViewProps) {
  return (
    <div
      className="hachi-scroll"
      style={{
        background: 'var(--hachi-canvas)',
        maxHeight: 380,
        overflow: 'auto',
        padding: '12px 0',
      }}
    >
      {/* HACHI-019: surface source-fetch errors inline instead of swallowing them */}
      {fetchError ? (
        <div
          style={{
            padding: '24px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            color: 'var(--hachi-danger)',
            fontSize: 13,
            lineHeight: '20px',
          }}
        >
          <Icon name="x" size={14} />
          <span>{fetchError}</span>
        </div>
      ) : lines.length === 0 ? (
        <div
          style={{
            padding: '32px 24px',
            textAlign: 'center',
            fontSize: 12.5,
            color: 'var(--hachi-muted)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {isGenerating ? 'Generating…' : 'Select a target to view its source.'}
        </div>
      ) : (
        lines.map((l, i) => <CodeLine key={i} line={l} index={i} isDiff={isDiff} />)
      )}
    </div>
  );
}
