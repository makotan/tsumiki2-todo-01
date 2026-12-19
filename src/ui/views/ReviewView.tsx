// REVIEW(function-weekly-review / screen-review、D14)。3 つの段階を順に案内し、最後に COMPLETE で記録する。
// キーは useViewKeys で受ける:→ / Enter で次へ、← / Esc で前へ(段階 1 ではメニューに戻る)。段階 3 の Enter は COMPLETE。
import { Button, Window } from '@bruceblay/materia-ui';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { projectsWithStatus, selectView } from '../../domain/lists';
import { isOverdueForReview, nextStep, prevStep, REVIEW_STEPS } from '../../domain/review';
import type { Item } from '../../domain/types';
import { CaptureDialog } from '../CaptureDialog';
import { sfx } from '../sound';
import { errorMessage, useData, useStore } from '../store';
import { useViewKeys, type ViewProps } from '../viewKeys';

// ボタンを押してもフォーカスを動かさない(フォーカスしたボタンの Enter と、全体の Enter が二重に効かないように)
const keepFocus = (e: MouseEvent) => e.preventDefault();

export function ReviewView({ focused, onExit }: ViewProps) {
  const data = useData();
  const { setSetting } = useStore();
  const [stepId, setStepId] = useState(1);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const step = REVIEW_STEPS[stepId - 1];
  const last = stepId === REVIEW_STEPS.length;
  const cursorState = focused ? 'active' : 'inactive';
  const overdue = isOverdueForReview(data.settings.last_review_at, new Date());

  const forward = () => {
    const n = nextStep(stepId);
    if (n === 'complete') return;
    setError(null);
    setStepId(n);
    sfx.cursor();
  };
  const backward = () => {
    const p = prevStep(stepId);
    setError(null);
    if (p === null) return onExit();
    setStepId(p);
    sfx.cancel();
  };
  const complete = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await setSetting('last_review_at', new Date().toISOString());
      sfx.confirm();
      setStepId(1);
      onExit();
    } catch (e) {
      sfx.error();
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  useViewKeys((action) => {
    switch (action) {
      case 'right':
        forward();
        return true;
      case 'confirm':
        if (last) void complete();
        else forward();
        return true;
      case 'left':
      case 'back':
        backward();
        return true;
      default:
        return false;
    }
  });

  return (
    <Window role="region" aria-label="REVIEW" className="ql-list-window ql-review" data-focused={focused}>
      <p className="mako-window-title">REVIEW</p>
      {/* 長い段階(段階 2)は中身だけを流し、ボタンの列は窓の下に見えたままにする */}
      <div className="ql-review-body">
        {overdue && <p className="ql-overdue">REVIEW OVERDUE</p>}
        <p className="ql-review-step">
          <span className="ql-info-label">STEP {stepId}/{REVIEW_STEPS.length}</span> {step.title}
        </p>

        {step.views.includes('inbox') && (
          <>
            <p>INBOX <span data-testid="inbox-count">{selectView(data, 'inbox').length}</span> 件</p>
            <Titles name="INBOX" items={selectView(data, 'inbox')} />
          </>
        )}
        {step.views.includes('calendar') && (
          <Titles name="CALENDAR" items={selectView(data, 'calendar')} extra={(i) => i.date} />
        )}
        {step.views.includes('projects') && (
          <Section name="PROJECTS">
            {projectsWithStatus(data).map((p) => (
              <li key={p.id}>
                {p.title}
                {p.noNextAction && <span className="ql-no-next"> NO NEXT ACTION</span>}
              </li>
            ))}
          </Section>
        )}
        {step.views.includes('next') && <Titles name="NEXT" items={selectView(data, 'next')} />}
        {step.views.includes('waiting') && (
          <Titles name="WAITING" items={selectView(data, 'waiting')} extra={(i) => i.waitingFor && `→ ${i.waitingFor}`} />
        )}
        {step.views.includes('someday') && <Titles name="SOMEDAY" items={selectView(data, 'someday')} />}

        {error && <p role="alert" className="ql-error">{error}</p>}
      </div>
      {/* Enter で押されるボタン(NEXT ▶ / COMPLETE)に手のカーソル。フォーカスが無ければ止めて薄くする */}
      <div role="group" aria-label="REVIEW BUTTONS" className="ql-buttons ql-review-buttons">
        {step.capture && (
          <Button size="sm" onMouseDown={keepFocus} onClick={() => setCaptureOpen(true)}>+ CAPTURE</Button>
        )}
        <Button size="sm" onMouseDown={keepFocus} onClick={backward}>◀ BACK</Button>
        {last ? (
          <Button size="sm" data-cursor={cursorState} onMouseDown={keepFocus} onClick={() => void complete()}>COMPLETE</Button>
        ) : (
          <Button size="sm" data-cursor={cursorState} onMouseDown={keepFocus} onClick={forward}>NEXT ▶</Button>
        )}
      </div>
      <CaptureDialog open={captureOpen} onClose={() => setCaptureOpen(false)} />
    </Window>
  );
}

function Section({ name, children }: { name: string; children: ReactNode }) {
  return (
    <>
      <p className="ql-info-label">{name}</p>
      <ul aria-label={name} className="ql-review-list">{children}</ul>
    </>
  );
}

function Titles({ name, items, extra }: { name: string; items: Item[]; extra?: (i: Item) => ReactNode }) {
  return (
    <Section name={name}>
      {items.length === 0 && <li className="ql-empty">(なし)</li>}
      {items.map((i) => (
        <li key={i.id}>
          {extra && extra(i) && <span className="row-date">{extra(i)} </span>}
          {i.title}
        </li>
      ))}
    </Section>
  );
}
