import type { View } from './types';

export interface ReviewStep {
  id: 1 | 2 | 3;
  title: string;
  views: View[];
  /** show the capture input in this step */
  capture: boolean;
}

export const REVIEW_STEPS: ReviewStep[] = [
  { id: 1, title: '頭を空にする', views: ['inbox'], capture: true },
  { id: 2, title: '見直す', views: ['calendar', 'projects', 'next', 'waiting'], capture: false },
  { id: 3, title: 'いつかを見直す', views: ['someday'], capture: false },
];

export const nextStep = (id: number): number | 'complete' => (id >= REVIEW_STEPS.length ? 'complete' : id + 1);

/** D14: previous step; null at the first step (= close). */
export const prevStep = (id: number): number | null => (id <= 1 ? null : id - 1);

const WEEK_MS = 7 * 86_400_000;
export function isOverdueForReview(lastReviewAt: string | null | undefined, now: Date): boolean {
  if (!lastReviewAt) return true;
  return now.getTime() - Date.parse(lastReviewAt) > WEEK_MS;
}
