export type Question = 'actionable' | 'keep' | 'twoMinutes' | 'delegate' | 'date' | 'multiStep';
export type Destination = 'someday' | 'trash' | 'done' | 'waiting' | 'calendar' | 'project' | 'next';
export type RequiredInput = 'waitingFor' | 'date' | 'projectTitle' | 'firstActionTitle';

export interface ClarifyState {
  question: Question;
  /** questions already answered, oldest first */
  trail: Question[];
  destination: Destination | null;
}

export interface Outcome {
  destination: Destination;
  requiredInputs: RequiredInput[];
  optionalInputs?: 'contextId'[];
}

type Next = Question | Destination;
const TREE: Record<Question, { yes: Next; no: Next }> = {
  actionable: { yes: 'twoMinutes', no: 'keep' },
  keep: { yes: 'someday', no: 'trash' },
  twoMinutes: { yes: 'done', no: 'delegate' },
  delegate: { yes: 'waiting', no: 'date' },
  date: { yes: 'calendar', no: 'multiStep' },
  multiStep: { yes: 'project', no: 'next' },
};
const QUESTIONS = new Set<string>(Object.keys(TREE));

export const start = (): ClarifyState => ({ question: 'actionable', trail: [], destination: null });

export function answer(state: ClarifyState, yes: boolean): ClarifyState {
  if (state.destination) return state;
  const n = TREE[state.question][yes ? 'yes' : 'no'];
  if (QUESTIONS.has(n)) {
    return { question: n as Question, trail: [...state.trail, state.question], destination: null };
  }
  return { ...state, destination: n as Destination };
}

/** D14: previous question; null at the first question (= close). */
export function back(state: ClarifyState): ClarifyState | null {
  if (state.destination) return { ...state, destination: null };
  if (state.trail.length === 0) return null;
  return {
    question: state.trail[state.trail.length - 1],
    trail: state.trail.slice(0, -1),
    destination: null,
  };
}

export function outcome(state: ClarifyState): Outcome | null {
  switch (state.destination) {
    case null: return null;
    case 'waiting': return { destination: 'waiting', requiredInputs: ['waitingFor'] };
    case 'calendar': return { destination: 'calendar', requiredInputs: ['date'] };
    case 'project': return { destination: 'project', requiredInputs: ['projectTitle', 'firstActionTitle'] };
    case 'next': return { destination: 'next', requiredInputs: [], optionalInputs: ['contextId'] };
    default: return { destination: state.destination, requiredInputs: [] };
  }
}
