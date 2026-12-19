// 振り分けの窓(function-clarify / screen-clarify、D1・D14・D21)。
// Inbox の先頭から 1 件ずつ、質問に YES / NO で答えて 7 つの行き先に振り分ける。
// 窓の間は全体のキー操作が止まるので、キーはこの窓が自分で受ける。
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, Input, Label } from '@bruceblay/materia-ui';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { ItemPatch } from '../../api';
import {
  answer, back, outcome, start, type ClarifyState, type Destination, type Question, type RequiredInput,
} from '../../domain/clarify';
import { selectView } from '../../domain/lists';
import type { Item, Project } from '../../domain/types';
import { forwardInitialFocus } from '../dialogFocus';
import { useModalLock } from '../keys';
import { sfx } from '../sound';
import { errorMessage, useData, useStore } from '../store';

export interface ClarifyDialogProps {
  open: boolean;
  onClose: () => void;
}

export const QUESTION_TEXT: Record<Question, string> = {
  actionable: '行動が必要ですか?',
  keep: '取っておきますか?',
  twoMinutes: '2 分で終わりますか?',
  delegate: '人に任せますか?',
  date: '日付が決まっていますか?',
  multiStep: '手順が複数ありますか?',
};

const INPUT_LABEL: Record<RequiredInput, string> = {
  waitingFor: 'WAITING FOR',
  date: 'DATE',
  projectTitle: 'PROJECT',
  firstActionTitle: 'FIRST ACTION',
};
const INPUT_HINT: Record<RequiredInput, string> = {
  waitingFor: '相手の名前',
  date: 'YYYY-MM-DD',
  projectTitle: 'プロジェクト名',
  firstActionTitle: '最初の行動',
};
const REQUIRED_MESSAGE: Record<RequiredInput, string> = {
  waitingFor: '相手の名前を入力してください',
  date: '日付を入力してください',
  projectTitle: 'プロジェクト名を入力してください',
  firstActionTitle: '最初の行動を入力してください',
};

/** INBOX の ▶ PROCESS INBOX の行・P キーから開く */
export function ClarifyDialog({ open, onClose }: ClarifyDialogProps) {
  useModalLock(open);
  const data = useData();
  const current = selectView(data, 'inbox')[0];
  // 窓の中身を項目ごとに作り直す(質問・入力・誤りを次の項目に持ち越さない)
  const escape = useRef<() => void>(onClose);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Escape' || e.nativeEvent.isComposing) return;
    // ライブラリの窓が Esc で閉じないようにする(defaultPrevented を見て何もしない)
    e.preventDefault();
    escape.current();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="ql-clarify" onKeyDown={onKeyDown} onFocus={forwardInitialFocus}>
        <DialogTitle>PROCESS INBOX</DialogTitle>
        {open && (current ? (
          <ClarifyItem key={current.id} item={current} escape={escape} onClose={onClose} />
        ) : (
          <Empty escape={escape} onClose={onClose} />
        ))}
      </DialogContent>
    </Dialog>
  );
}

type EscapeRef = { current: () => void };

/** 窓の中の [data-autofocus] にフォーカスを移す(段階が変わるたび。窓は開いたままなので onFocus は来ない) */
function useStepFocus(dep: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, [dep]);
  return ref;
}

function Empty({ escape, onClose }: { escape: EscapeRef; onClose: () => void }) {
  escape.current = onClose;
  const ref = useStepFocus(null);
  return (
    <div ref={ref}>
      <DialogDescription>INBOX は空です</DialogDescription>
      <div className="ql-buttons">
        <Button data-autofocus sound="cancel" onClick={onClose}>CLOSE</Button>
      </div>
    </div>
  );
}

function ClarifyItem({ item, escape, onClose }: { item: Item; escape: EscapeRef; onClose: () => void }) {
  const store = useStore();
  const [state, setState] = useState<ClarifyState>(start);
  const [choice, setChoice] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<Record<RequiredInput, string>>({
    waitingFor: '', date: '', projectTitle: item.title, firstActionTitle: '',
  });
  // 作ったあとに項目の保存が失敗したら、やり直しで同じプロジェクトを使う(重複して作らない)
  const createdProject = useRef<string | null>(null);
  const id = useId();

  const out = outcome(state);
  const inputs = out?.requiredInputs ?? [];
  const step = out ? `in:${out.destination}` : `q:${state.question}`;
  const ref = useStepFocus(step);

  const goBack = () => {
    const prev = back(state);
    setError(null);
    sfx.cancel();
    if (!prev) return onClose();
    setState(prev);
    setChoice(0);
  };
  escape.current = goBack;

  const apply = async (dest: Destination, f: typeof fields) => {
    const patch = (): Promise<unknown> => {
      switch (dest) {
        case 'waiting': return store.updateItem(item.id, { status: 'waiting', waitingFor: f.waitingFor.trim() });
        case 'calendar': return store.updateItem(item.id, { status: 'calendar', date: f.date.trim() });
        case 'project': return (async () => {
          if (!createdProject.current) {
            const p = (await store.createProject({ title: f.projectTitle })) as Project;
            createdProject.current = p.id;
          }
          const ip: ItemPatch = { status: 'next', projectId: createdProject.current, title: f.firstActionTitle };
          return store.updateItem(item.id, ip);
        })();
        default: return store.updateItem(item.id, { status: dest });
      }
    };
    setBusy(true);
    try {
      await patch();
      sfx.confirm();
      return true;
    } catch (e) {
      sfx.error();
      setError(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const decide = (yes: boolean) => {
    if (busy) return;
    setError(null);
    const next = answer(state, yes);
    const o = outcome(next);
    if (o && o.requiredInputs.length === 0) {
      // 入力の要らない行き先はすぐに保存する。成功すると項目が Inbox から消え、次の項目に作り直される
      void apply(o.destination, fields);
      return;
    }
    sfx.confirm();
    setState(next);
    setChoice(0);
  };

  const submit = () => {
    if (busy || !out) return;
    const missing = inputs.find((k) => fields[k].trim() === '');
    if (missing) {
      sfx.error();
      setError(REQUIRED_MESSAGE[missing]);
      return;
    }
    setError(null);
    void apply(out.destination, fields);
  };

  const onAnswerKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      setChoice((c) => 1 - c);
      sfx.cursor();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      decide(choice === 0);
    }
  };

  const onFieldKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    submit();
  };

  return (
    <div ref={ref}>
      <p className="ql-clarify-item"><span className="ql-info-label">ITEM</span> {item.title}</p>
      {out ? (
        <div className="ql-fields">
          {inputs.map((k, i) => (
            <div key={k} className="ql-field">
              <Label htmlFor={`${id}-${k}`}>{INPUT_LABEL[k]}</Label>
              <Input
                id={`${id}-${k}`}
                value={fields[k]}
                placeholder={INPUT_HINT[k]}
                data-autofocus={i === 0 ? '' : undefined}
                onChange={(e) => setFields((f) => ({ ...f, [k]: e.target.value }))}
                onKeyDown={onFieldKey}
              />
            </div>
          ))}
        </div>
      ) : (
        <>
          <p className="ql-question">{QUESTION_TEXT[state.question]}</p>
          <div
            role="listbox"
            aria-label={QUESTION_TEXT[state.question]}
            tabIndex={0}
            data-autofocus=""
            className="mako-list ql-answers"
            data-focused
            onKeyDown={onAnswerKey}
          >
            {['YES', 'NO'].map((label, i) => (
              <div
                key={label}
                role="option"
                aria-selected={choice === i}
                data-highlighted={choice === i ? '' : undefined}
                className="mako-list-item"
                onClick={() => decide(i === 0)}
              >
                {label}
              </div>
            ))}
          </div>
        </>
      )}
      {error && <p role="alert" className="ql-error">{error}</p>}
      <div className="ql-buttons">
        {out && <Button onClick={submit}>OK</Button>}
        <Button variant="ghost" onClick={goBack}>BACK</Button>
      </div>
    </div>
  );
}
