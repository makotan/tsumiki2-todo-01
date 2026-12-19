import { Dialog, DialogContent, DialogDescription, DialogTitle, Input } from '@bruceblay/materia-ui';
import { useState, type KeyboardEvent } from 'react';
import { forwardInitialFocus } from './dialogFocus';
import { useModalLock } from './keys';
import { sfx } from './sound';
import { useStore } from './store';

/** 収集の窓(screen-capture)。Enter で Inbox に足し、開いたまま次を入力できる。Esc で閉じる */
export function CaptureDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  useModalLock(open);
  const { createItem } = useStore();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);

  const onKeyDown = async (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    if (!title.trim()) {
      sfx.error();
      setMessage({ error: true, text: '題を入力してください' });
      return;
    }
    try {
      await createItem({ title });
      sfx.confirm();
      setMessage({ error: false, text: `INBOX に入れました: ${title.trim()}` });
      setTitle('');
    } catch (err) {
      sfx.error();
      setMessage({ error: true, text: String(err) });
    }
  };

  const close = () => {
    setTitle('');
    setMessage(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="ql-capture" onFocus={forwardInitialFocus}>
        <DialogTitle>CAPTURE</DialogTitle>
        <DialogDescription>思いついたことを一行で INBOX に入れます(Enter で追加、Esc で閉じる)</DialogDescription>
        {/* 知らせは入力欄の上に出す。入力欄は Enter の後も同じ位置に残り、フォーカスも保つ */}
        {message && <p role={message.error ? 'alert' : 'status'} className={message.error ? 'ql-error ql-capture-msg' : 'ql-capture-msg'}>{message.text}</p>}
        <Input
          aria-label="TITLE"
          value={title}
          data-autofocus
          placeholder={message && !message.error ? '次の項目を入力' : 'ここに入力'}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={onKeyDown}
        />
      </DialogContent>
    </Dialog>
  );
}
