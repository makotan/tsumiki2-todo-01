import { describe, expect, it } from 'vitest';
import { EXP_PER_ITEM, totalExp } from './exp';
import { item } from './fixtures';

describe('exp', () => {
  const items = [
    item({ id: 'a', status: 'done', completedAt: 'x' }),
    item({ id: 'b', status: 'trash', completedAt: 'x' }),
    item({ id: 'c', status: 'next' }),
  ];
  it('10 per completed item, including trashed', () => {
    expect(EXP_PER_ITEM).toBe(10);
    expect(totalExp([], {})).toBe(0);
    expect(totalExp(items, {})).toBe(20);
  });
  it('adds exp_archived (D17)', () => {
    expect(totalExp(items, { exp_archived: '50' })).toBe(70);
    expect(totalExp([], { exp_archived: '30' })).toBe(30);
  });
  it('non-numeric exp_archived counts as 0', () => {
    expect(totalExp(items, { exp_archived: 'abc' })).toBe(20);
    expect(totalExp(items, { exp_archived: '' })).toBe(20);
  });
});
