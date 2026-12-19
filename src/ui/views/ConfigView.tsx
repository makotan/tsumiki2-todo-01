import { Window } from '@bruceblay/materia-ui';
import type { ViewProps } from '../viewKeys';

/** CONFIG(T6 で実装する)。キーは useViewKeys で受ける */
export function ConfigView({ focused }: ViewProps) {
  return (
    <Window role="region" aria-label="CONFIG" className="ql-list-window" data-focused={focused}>
      <p className="mako-window-title">CONFIG</p>
      <p>音とコンテキストの設定は準備中です(COMING SOON)</p>
    </Window>
  );
}
