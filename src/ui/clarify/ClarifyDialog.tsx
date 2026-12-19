import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@bruceblay/materia-ui';
import { useModalLock } from '../keys';

export interface ClarifyDialogProps {
  open: boolean;
  onClose: () => void;
}

/** 振り分けの手順(T6 で実装する)。INBOX の ▶ PROCESS INBOX の行・P キーから開く */
export function ClarifyDialog({ open, onClose }: ClarifyDialogProps) {
  useModalLock(open);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>PROCESS INBOX</DialogTitle>
        <DialogDescription>振り分けの手順は準備中です</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
