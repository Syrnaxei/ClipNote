interface ModalHeadingProps {
  label: string;
  title: string;
  onClose: () => void;
  busy?: boolean;
}

export default function ModalHeading({ label, title, onClose, busy }: ModalHeadingProps) {
  return (
    <div className="modal-heading">
      <div>
        <span className="eyebrow">{label}</span>
        <h3 className="modal-title">{title}</h3>
      </div>
      <button type="button" className="modal-close" aria-label="关闭" disabled={busy} onClick={onClose}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
