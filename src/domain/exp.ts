import type { Item, Settings } from './types';

export const EXP_PER_ITEM = 10;

/** D17: 10 × completed items + archived EXP from emptied trash. */
export function totalExp(items: Item[], settings: Settings): number {
  const archived = Number(settings.exp_archived ?? 0);
  return EXP_PER_ITEM * items.filter((i) => i.completedAt != null).length + (Number.isFinite(archived) ? archived : 0);
}
