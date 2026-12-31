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
      <button className="modal-close" aria-label="关闭" disabled={busy} onClick={onClose}>×</button>
    </div>
  );
}
