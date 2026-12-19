import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle,
} from '@bruceblay/materia-ui';
import { useModalLock } from './keys';

/** EMPTY ALL の確認の窓(D19)。この操作だけは元に戻せない */
export function EmptyTrashConfirm({ open, onConfirm, onClose }: { open: boolean; onConfirm: () => void; onClose: () => void }) {
  useModalLock(open);
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogTitle>EMPTY ALL</AlertDialogTitle>
        <AlertDialogDescription>ゴミ箱の項目とプロジェクトをすべて消します。元に戻せません。</AlertDialogDescription>
        <div className="ql-buttons">
          <AlertDialogAction onClick={onConfirm}>EMPTY</AlertDialogAction>
          <AlertDialogCancel>CANCEL</AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
