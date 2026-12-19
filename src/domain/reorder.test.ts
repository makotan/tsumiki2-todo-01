import { describe, expect, it } from 'vitest';
import { moveById, swap } from './reorder';

describe('reorder', () => {
  const ids = ['a', 'b', 'c', 'd'];
  it('moveById forward/backward', () => {
    expect(moveById(ids, 'a', 'c')).toEqual(['b', 'c', 'a', 'd']);
    expect(moveById(ids, 'd', 'b')).toEqual(['a', 'd', 'b', 'c']);
  });
  it('moveById no-op / unknown ids return a copy', () => {
    expect(moveById(ids, 'a', 'a')).toEqual(ids);
    expect(moveById(ids, 'a', 'a')).not.toBe(ids);
    expect(moveById(ids, 'z', 'a')).toEqual(ids);
  });
  it('swap', () => {
    expect(swap(ids, 'a', 'd')).toEqual(['d', 'b', 'c', 'a']);
    expect(ids).toEqual(['a', 'b', 'c', 'd']);
    expect(swap(ids, 'a', 'z')).toEqual(ids);
  });
});
