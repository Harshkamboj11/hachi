import { Icon } from '../../../components/icons/Icon';
import type { SourceEditor } from '../useSourceEditor';

interface EditControlsProps {
  editor: SourceEditor;
  hasTarget: boolean;
}

/** Edit while the viewer is read-only; Cancel and Save while you edit. */
export function EditControls({ editor, hasTarget }: EditControlsProps) {
  return editor.active ? (
    <div style={{ display: 'inline-flex', gap: 6 }}>
      <button
        className="hachi-ghost-icon-btn-bg"
        onClick={editor.cancel}
        title="Discard edits and return to read-only view"
        style={{
          height: 28,
          padding: '0 12px',
          border: '0.5px solid var(--hachi-line)',
          borderRadius: 6,
          font: '500 12px var(--font-body)',
          cursor: 'pointer',
          color: 'var(--hachi-muted)',
          transition: 'background var(--dur-fast) var(--ease)',
        }}
      >
        Cancel
      </button>
      <button
        className="hachi-mcp-submit-btn"
        onClick={() => void editor.save()}
        disabled={editor.isSaving}
        title="Save edited content to the gateway (POST /authoring/targets/{name}/source)"
        style={{
          height: 28,
          padding: '0 13px',
          border: 'none',
          borderRadius: 6,
          font: '500 12px var(--font-body)',
          transition: 'background var(--dur-fast) var(--ease)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Icon name="check" size={12} />
        {editor.isSaving ? 'Saving…' : 'Save'}
      </button>
    </div>
  ) : (
    <button
      className="hachi-ghost-icon-btn-bg"
      onClick={editor.open}
      disabled={!hasTarget}
      title="Switch to manual edit mode: type directly and save to the gateway"
      style={{
        height: 28,
        padding: '0 12px',
        border: '0.5px solid var(--hachi-line)',
        borderRadius: 6,
        font: '500 12px var(--font-body)',
        cursor: hasTarget ? 'pointer' : 'not-allowed',
        color: 'var(--hachi-muted)',
        transition: 'background var(--dur-fast) var(--ease)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        opacity: hasTarget ? 1 : 0.4,
      }}
    >
      <Icon name="file-code" size={12} />
      Edit
    </button>
  );
}
