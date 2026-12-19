import { Button, Window } from '@bruceblay/materia-ui';

export interface InfoBarProps {
  exp: number;
  /** YYYY-MM-DD、まだなら null */
  lastReview: string | null;
  /** 最後のレビューから 7 日を過ぎた(まだなら true) */
  overdue: boolean;
  /** NEXT の絞り込み中のコンテキストの名前。null は ALL */
  contextName: string | null;
  onCycleContext: () => void;
  onCapture: () => void;
}

/** 下の情報の帯(screen-main、D20・D22b) */
export function InfoBar({ exp, lastReview, overdue, contextName, onCycleContext, onCapture }: InfoBarProps) {
  return (
    <Window role="region" aria-label="INFO" className="ql-info" compact>
      <span className="ql-info-cell">
        <span className="ql-info-label">EXP</span> <span data-testid="exp-total">{exp}</span>
      </span>
      <span className="ql-info-cell">
        <span className="ql-info-label">LAST REVIEW</span> <span data-testid="last-review">{lastReview ?? 'NEVER'}</span>
        {overdue && <span className="ql-overdue"> REVIEW OVERDUE</span>}
      </span>
      <Button variant="ghost" size="sm" onClick={onCycleContext}>
        CONTEXT {contextName ?? 'ALL'}
      </Button>
      <Button size="sm" onClick={onCapture}>+ CAPTURE</Button>
    </Window>
  );
}
