import ModalHeading from './ModalHeading';
import { useEffect, useState } from 'react';
import { useDismissAnimation } from '../useDismissAnimation';

interface ClipboardCreateModalProps {
  clipboards: { name: string }[];
  onCancel: () => void;
  onCreate: (name: string, nsfw: boolean) => Promise<void>;
}

function ClipboardCreateModal({ clipboards, onCancel, onCreate }: ClipboardCreateModalProps) {
  const [name, setName] = useState('');
  const [nsfw, setNsfw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { closing, dismiss: closeModal } = useDismissAnimation();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !closing) {
        closeModal(onCancel);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel, submitting, closing, closeModal]);

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('请输入剪切板名称');
      return;
    }
    if (clipboards.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('已存在同名剪切板');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onCreate(trimmed, nsfw);
      closeModal(onCancel);
    } catch {
      setError('创建失败，请重试');
      setSubmitting(false);
    }
  };

  const dismiss = () => {
    if (submitting || closing) return;
    closeModal(onCancel);
  };

  return (
    <div
      className={`modal-overlay ${closing ? 'is-closing' : ''}`}
      onMouseDown={(e) => e.target === e.currentTarget && dismiss()}
    >
      <div className="modal-card" role="dialog" aria-modal="true">
        <ModalHeading label="NEW BOARD" title="新建剪切板" onClose={dismiss} busy={submitting} />
        <div className="modal-field">
          <label className="modal-label" htmlFor="clipboard-create-name">剪切板名称</label>
          <input
            id="clipboard-create-name"
            className="modal-input"
            value={name}
            maxLength={255}
            placeholder="剪切板名称"
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            autoFocus
          />
        </div>
        <div className="nsfw-field">
          <div className="nsfw-field-text">
            <span className="modal-label">模糊显示内容　NSFW</span>
            <span className="nsfw-field-desc">开启后条目内容在列表中默认模糊显示</span>
          </div>
          <button
            className={`toggle-switch ${nsfw ? 'on' : ''}`}
            role="switch"
            aria-checked={nsfw}
            aria-label="NSFW，模糊显示条目内容"
            onClick={() => setNsfw((v) => !v)}
          >
            <span className="toggle-knob" />
          </button>
        </div>
        {error && <div className="modal-error">{error}</div>}
        <div className="modal-actions">
          <button className="modal-cancel" onClick={dismiss} disabled={submitting}>
            取消
          </button>
          <button className="modal-confirm" onClick={submit} disabled={submitting}>
            创建剪切板
          </button>
        </div>
      </div>
    </div>
  );
}

export default ClipboardCreateModal;
