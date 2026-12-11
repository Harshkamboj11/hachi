import { Icon } from '../../../components/icons/Icon';
import type { DiffLine } from '../../../lib/data/types';
import type { SourceEditor } from '../useSourceEditor';
import { CodeView } from './CodeView';
import { EditControls } from './EditControls';
import { ModeToggle } from './ModeToggle';

interface SourceViewerProps {
  target: string;
  isDiff: boolean;
  onModeChange: (mode: 'diff' | 'source') => void;
  editor: SourceEditor;
  lines: DiffLine[];
  fetchError: string | null;
  isGenerating: boolean;
}

/** The selected target's code, as a diff or as source, or in the manual editor. */
export function SourceViewer({
  target,
  isDiff,
  onModeChange,
  editor,
  lines,
  fetchError,
  isGenerating,
}: SourceViewerProps) {
  return (
    <div
      style={{
        background: 'var(--hachi-surface)',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      {/* Viewer header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '13px 16px',
          borderBottom: '0.5px solid var(--hachi-line)',
        }}
      >
        <span style={{ color: 'var(--hachi-muted)', display: 'inline-flex' }}>
          <Icon name="file-code" size={15} />
        </span>
        {/* Shrinks with an ellipsis, so a long name can't push the buttons out (BB-204). */}
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 500,
            fontSize: 13,
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {target}
        </span>

        {/* Diff / Source toggle (hidden in edit mode) */}
        {!editor.active && <ModeToggle isDiff={isDiff} onChange={onModeChange} />}

        {/* Edit / Save / Cancel buttons */}
        <EditControls editor={editor} hasTarget={Boolean(target)} />
      </div>

      {/* Code viewer / edit textarea */}
      {editor.active ? (
        <textarea
          value={editor.content}
          onChange={(e) => editor.setContent(e.target.value)}
          spellCheck={false}
          aria-label="Source editor"
          style={{
            display: 'block',
            width: '100%',
            minHeight: 380,
            padding: '12px 16px',
            background: 'var(--hachi-canvas)',
            color: 'var(--hachi-ink)',
            fontFamily: 'var(--font-mono)',
            fontSize: 12.5,
            lineHeight: '22px',
            border: 'none',
            outline: 'none',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
      ) : (
        <CodeView
          lines={lines}
          isDiff={isDiff}
          fetchError={fetchError}
          isGenerating={isGenerating}
        />
      )}
    </div>
  );
}
