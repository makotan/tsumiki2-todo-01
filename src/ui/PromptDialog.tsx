import { Button, Dialog, DialogContent, DialogTitle, Input } from '@bruceblay/materia-ui';
import { useState, type KeyboardEvent } from 'react';
import { forwardInitialFocus } from './dialogFocus';
import { useModalLock } from './keys';
import { sfx } from './sound';
import { errorMessage } from './store';

export interface PromptDialogProps {
  title: string;
  /** 入力欄の名前(TITLE・NAME) */
  label: string;
  initial?: string;
  /** 保存する。reject したら、その文字列を窓に出して開いたままにする */
  onSubmit: (value: string) => Promise<unknown>;
  onClose: () => void;
}

/**
 * 一行の入力の窓(プロジェクトの作成・名前の変更、行動の追加、コンテキストの作成・名前の変更)。
 * Enter か OK で保存して閉じ、Esc で保存せずに閉じる。開いている間、全体のキー操作は止まる。
 */
export function PromptDialog({ title, label, initial = '', onSubmit, onClose }: PromptDialogProps) {
  useModalLock(true);
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    try {
      await onSubmit(value);
      sfx.confirm();
      onClose();
    } catch (e) {
      sfx.error();
      setError(errorMessage(e));
    }
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    void submit();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="ql-prompt" onFocus={forwardInitialFocus}>
        <DialogTitle>{title}</DialogTitle>
        <Input aria-label={label} value={value} data-autofocus onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} />
        {error && <p role="alert" className="ql-error">{error}</p>}
        <div className="ql-buttons">
          <Button onClick={() => void submit()}>OK</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
