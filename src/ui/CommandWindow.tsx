import { Command, CommandItem, Dialog, DialogContent, DialogTitle } from '@bruceblay/materia-ui';
import { forwardInitialFocus } from './dialogFocus';
import { useModalLock } from './keys';

export interface CommandEntry { value: string; label: string }

export interface CommandWindowProps {
  title: string;
  commands: CommandEntry[];
  onSelect: (value: string) => void;
  onClose: () => void;
}

/**
 * 行の操作の窓(screen-row-commands、D19)。↑↓ で選び、Enter で決定、Esc で閉じる。
 * 窓の中はライブラリの Command がキーを受ける(全体のキー操作は窓の間は止まる)。
 * T6 の PROJECTS・CONFIG の行の命令も、この部品で出す。最後に CANCEL を置くこと。
 */
export function CommandWindow({ title, commands, onSelect, onClose }: CommandWindowProps) {
  useModalLock(true);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="ql-command-window" onFocus={forwardInitialFocus}>
        <DialogTitle>{title}</DialogTitle>
        <Command aria-label="COMMANDS" value={null} onValueChange={(v) => v && onSelect(v)}>
          {commands.map((c) => (
            <CommandItem key={c.value} value={c.value}>{c.label}</CommandItem>
          ))}
        </Command>
      </DialogContent>
    </Dialog>
  );
}
