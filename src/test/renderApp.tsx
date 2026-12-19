import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import type { ListAll } from '../domain/types';
import { installFakeBackend } from './fakeBackend';

export async function renderApp(seed: Partial<ListAll> = {}) {
  const backend = installFakeBackend(seed);
  const user = userEvent.setup();
  const utils = render(<App />);
  await screen.findByRole('listbox', { name: 'MENU' });
  return { backend, user, ...utils };
}

export const menu = () => screen.getByRole('listbox', { name: 'MENU' });
export const menuItem = (label: string) => within(menu()).getByRole('option', { name: label });
/** 左の一覧(aria-label は一覧の名前) */
export const list = (label: string) => screen.getByRole('listbox', { name: label });
export const rows = (label: string) => within(list(label)).queryAllByRole('option');
export const rowTitles = (label: string) =>
  rows(label).map((r) => r.querySelector('.row-title')?.textContent ?? r.textContent);
export const highlighted = (label: string) => rows(label).find((r) => r.getAttribute('aria-selected') === 'true');

/** 今日から n 日後(ローカル)の YYYY-MM-DD */
export const daysFromToday = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
