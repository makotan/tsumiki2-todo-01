import { describe, expect, it } from 'vitest';
import { atbFor } from './atb';
import { item } from './fixtures';

const T = '2026-12-19';
const at = (date: string | null, status: 'next' | 'done' | 'trash' = 'next') => atbFor(item({ id: 'x', date, status }), T);

describe('atbFor', () => {
  it('null without date', () => expect(at(null)).toBeNull());
  it('null for done/trash', () => {
    expect(at('2026-12-20', 'done')).toBeNull();
    expect(at('2026-12-20', 'trash')).toBeNull();
  });
  it('null when more than 7 days ahead', () => expect(at('2026-12-27')).toBeNull());
  it('7 days ahead = 0%', () => expect(at('2026-12-26')).toEqual({ percent: 0, overdue: false }));
  it('today = 100%', () => expect(at(T)).toEqual({ percent: 100, overdue: false }));
  it('linear per day', () => {
    expect(at('2026-12-22')!.percent).toBeCloseTo((4 / 7) * 100, 5);
  });
  it('overdue is full and flagged', () => expect(at('2026-12-18')).toEqual({ percent: 100, overdue: true }));
  it('works across month boundary', () => {
    expect(atbFor(item({ id: 'x', date: '2027-01-02' }), '2026-12-30')!.percent).toBeCloseTo((5 / 7) * 100, 5);
  });
});
