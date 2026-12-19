import { describe, expect, it } from 'vitest';
import { answer, back, outcome, start, type ClarifyState } from './clarify';

const run = (...a: boolean[]): ClarifyState => a.reduce((s, y) => answer(s, y), start());

describe('clarify', () => {
  it('starts at actionable', () => {
    expect(start().question).toBe('actionable');
    expect(outcome(start())).toBeNull();
  });
  it('not actionable + keep -> someday', () => {
    expect(outcome(run(false, true))).toEqual({ destination: 'someday', requiredInputs: [] });
  });
  it('not actionable + not keep -> trash', () => {
    expect(outcome(run(false, false))).toEqual({ destination: 'trash', requiredInputs: [] });
  });
  it('under 2 minutes -> done', () => {
    expect(outcome(run(true, true))).toEqual({ destination: 'done', requiredInputs: [] });
  });
  it('delegate -> waiting needing waitingFor', () => {
    expect(outcome(run(true, false, true))).toEqual({ destination: 'waiting', requiredInputs: ['waitingFor'] });
  });
  it('date -> calendar needing date', () => {
    expect(outcome(run(true, false, false, true))).toEqual({ destination: 'calendar', requiredInputs: ['date'] });
  });
  it('multi-step -> project needing projectTitle and firstActionTitle', () => {
    expect(outcome(run(true, false, false, false, true))).toEqual({
      destination: 'project', requiredInputs: ['projectTitle', 'firstActionTitle'],
    });
  });
  it('else -> next with optional contextId', () => {
    expect(outcome(run(true, false, false, false, false))).toEqual({
      destination: 'next', requiredInputs: [], optionalInputs: ['contextId'],
    });
  });
  it('question order', () => {
    const qs = [start().question];
    let s = start();
    for (const y of [true, false, false, false]) { s = answer(s, y); qs.push(s.question); }
    expect(qs).toEqual(['actionable', 'twoMinutes', 'delegate', 'date', 'multiStep']);
  });
  it('back goes to previous question; first question returns null', () => {
    const s = run(true, false);
    expect(s.question).toBe('delegate');
    const b = back(s)!;
    expect(b.question).toBe('twoMinutes');
    expect(back(b)!.question).toBe('actionable');
    expect(back(start())).toBeNull();
  });
  it('back from an outcome returns to the question that produced it', () => {
    const s = run(true, false, true);
    expect(outcome(s)?.destination).toBe('waiting');
    const b = back(s)!;
    expect(b.question).toBe('delegate');
    expect(outcome(b)).toBeNull();
  });
  it('keep question back goes to actionable', () => {
    const s = run(false);
    expect(s.question).toBe('keep');
    expect(back(s)!.question).toBe('actionable');
  });
  it('answer after outcome is a no-op', () => {
    const s = run(false, true);
    expect(answer(s, false)).toBe(s);
  });
});
