import type { Item } from './types';

export const EXP_PER_ITEM = 10;

export const totalExp = (items: Item[]): number =>
  EXP_PER_ITEM * items.filter((i) => i.completedAt != null).length;
