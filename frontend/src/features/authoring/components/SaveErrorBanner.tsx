import { Icon } from '../../../components/icons/Icon';

interface SaveErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

/** Why the manual edit didn't save, with a button to dismiss it. */
export function SaveErrorBanner({ message, onDismiss }: SaveErrorBannerProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 14px',
        background: 'rgba(192,57,43,0.10)',
        border: '0.5px solid var(--hachi-danger)',
        borderRadius: 10,
        fontSize: 13,
        color: 'var(--hachi-danger)',
      }}
    >
      <Icon name="x" size={14} />
      <span style={{ flex: 1 }}>{message}</span>
      <button
        onClick={onDismiss}
        aria-label="Dismiss"
        style={{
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
  );
}
