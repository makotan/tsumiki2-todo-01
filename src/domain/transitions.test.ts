import { describe, expect, it } from 'vitest';
import { allowedStatuses } from './transitions';

describe('allowedStatuses (D3)', () => {
  it('進行中の状態からは、進行中の 5 状態と done / trash に移せる', () => {
    expect(allowedStatuses('inbox')).toEqual(['inbox', 'next', 'waiting', 'someday', 'calendar', 'done', 'trash']);
    expect(allowedStatuses('calendar')).toEqual(['inbox', 'next', 'waiting', 'someday', 'calendar', 'done', 'trash']);
  });
  it('done からは next(完了の取り消し)と trash だけ(今の状態を先頭に含む)', () => {
    expect(allowedStatuses('done')).toEqual(['done', 'next', 'trash']);
  });
  it('trash は詳細の窓では変えない', () => {
    expect(allowedStatuses('trash')).toEqual(['trash']);
  });
});
