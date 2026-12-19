import { describe, expect, it } from 'vitest';
import { EXP_PER_ITEM, totalExp } from './exp';
import { item } from './fixtures';

describe('exp', () => {
  it('10 per completed item, including trashed', () => {
    expect(EXP_PER_ITEM).toBe(10);
    expect(totalExp([])).toBe(0);
    expect(totalExp([
      item({ id: 'a', status: 'done', completedAt: 'x' }),
      item({ id: 'b', status: 'trash', completedAt: 'x' }),
      item({ id: 'c', status: 'next' }),
    ])).toBe(20);
  });
});
