// 効果音はライブラリに同梱のものを playSound で鳴らす(SoundProvider が切っていれば鳴らない)。
import { playSound } from '@bruceblay/materia-ui';

export const sfx = {
  cursor: () => playSound('cursor'),
  confirm: () => playSound('confirm'),
  cancel: () => playSound('cancel'),
  error: () => playSound('error'),
};
