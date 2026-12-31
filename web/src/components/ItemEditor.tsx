import { useLayoutEffect, useRef, useState } from 'react';
import type { ClipboardItem } from '../types';
import ModalHeading from './ModalHeading';
import './ItemEditor.css';

interface ItemEditorProps {
  item: ClipboardItem;
  inline: boolean;
  onSave: (id: number, text: string) => Promise<void>;
  onClose: () => void;
}

export default function ItemEditor({ item, inline, onSave, onClose }: ItemEditorProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(item.content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    const el = dialog.current;
    el?.showModal();
    input.current?.focus();
    return () => el?.close();
  }, []);

  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [text]);

  async function save() {
    if (saving || !text.trim()) return;
    setSaving(true);
    try {
      await onSave(item.id, text);
      onClose();
    } catch {
      setSaving(false);
      setError('保存失败，请重试');
    }
  }

  const fields = (
    <>
      <label className="modal-label" htmlFor={`edit-${item.id}`}>{inline ? '编辑条目' : '正文'}</label>
      <textarea
        ref={input}
        id={`edit-${item.id}`}
        className="edit-input"
        value={text}
        readOnly={saving}
        onChange={event => setText(event.target.value)}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            save();
          }
          if (inline && event.key === 'Escape' && !saving) onClose();
        }}
      />
      <div className="edit-meta">
        <span>{new Date(item.created_at).toLocaleString('zh-CN')}{item.device && `　/　${item.device}`}</span>
        <span>{Array.from(text).length} 字符</span>
      </div>
      {error && <div className="modal-error" role="alert">{error}</div>}
      <div className="modal-actions">
        <button className="modal-cancel cancel-button" onClick={onClose} disabled={saving}>取消</button>
        <button className="modal-confirm save-button" onClick={save} disabled={saving || !text.trim()}>保存</button>
      </div>
    </>
  );

  if (inline) return <div className="edit-mode">{fields}</div>;
  return (
    <dialog
      className="modal-card edit-mode"
      ref={dialog}
      aria-label="编辑条目"
      onCancel={event => {
        event.preventDefault();
        if (!saving) onClose();
      }}
    >
      <ModalHeading label="EDIT ITEM" title="编辑条目" onClose={onClose} busy={saving} />
      {fields}
    </dialog>
  );
}
