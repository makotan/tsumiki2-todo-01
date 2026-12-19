import type { Item } from './types';

const DAY = 86_400_000;
const WINDOW_DAYS = 7;
const dayNumber = (ymd: string) => Math.round(Date.parse(`${ymd}T00:00:00Z`) / DAY);

export interface Atb { percent: number; overdue: boolean }

export function atbFor(item: Item, today: string): Atb | null {
  if (!item.date || item.status === 'done' || item.status === 'trash') return null;
  const days = dayNumber(item.date) - dayNumber(today);
  if (days > WINDOW_DAYS) return null;
  if (days < 0) return { percent: 100, overdue: true };
  return { percent: ((WINDOW_DAYS - days) / WINDOW_DAYS) * 100, overdue: false };
}
