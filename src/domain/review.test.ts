import { describe, expect, it } from 'vitest';
import { isOverdueForReview, nextStep, prevStep, REVIEW_STEPS } from './review';

describe('review', () => {
  it('has 3 steps', () => {
    expect(REVIEW_STEPS.map((s) => [s.id, s.title])).toEqual([
      [1, '頭を空にする'], [2, '見直す'], [3, 'いつかを見直す'],
    ]);
    expect(REVIEW_STEPS[0].views).toEqual(['inbox']);
    expect(REVIEW_STEPS[0].capture).toBe(true);
    expect(REVIEW_STEPS[1].views).toEqual(['calendar', 'projects', 'next', 'waiting']);
    expect(REVIEW_STEPS[2].views).toEqual(['someday']);
  });
  it('nextStep advances; at last returns "complete"', () => {
    expect(nextStep(1)).toBe(2);
    expect(nextStep(2)).toBe(3);
    expect(nextStep(3)).toBe('complete');
  });
  it('prevStep goes back; at first returns null (close)', () => {
    expect(prevStep(3)).toBe(2);
    expect(prevStep(2)).toBe(1);
    expect(prevStep(1)).toBeNull();
  });
  it('isOverdueForReview', () => {
    const now = new Date('2026-12-19T12:00:00Z');
    expect(isOverdueForReview(undefined, now)).toBe(true);
    expect(isOverdueForReview(null, now)).toBe(true);
    expect(isOverdueForReview('2026-12-12T12:00:00Z', now)).toBe(false);
    expect(isOverdueForReview('2026-12-12T11:59:59Z', now)).toBe(true);
    expect(isOverdueForReview('2026-12-18T00:00:00Z', now)).toBe(false);
  });
});
