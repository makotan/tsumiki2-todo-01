import { Window } from '@bruceblay/materia-ui';
import type { ViewProps } from '../viewKeys';

/** REVIEW(T6 で実装する)。キーは useViewKeys で受ける */
export function ReviewView({ focused }: ViewProps) {
  return (
    <Window role="region" aria-label="REVIEW" className="ql-list-window" data-focused={focused}>
      <p className="mako-window-title">REVIEW</p>
      <p>週次レビューは準備中です(COMING SOON)</p>
    </Window>
  );
}
