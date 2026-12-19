import type { FocusEvent } from 'react';

const FIRST = 'input:not([type="hidden"]), textarea:not([aria-hidden="true"]), select, button, [tabindex="0"]';

/**
 * 窓が開いたとき、ライブラリの Dialog は窓そのもの(tabindex=-1)にフォーカスを置く(autoFocus は効かない)。
 * 窓そのものにフォーカスが来たら、[data-autofocus] の欄か、最初の欄に移す。DialogContent の onFocus に渡す。
 */
export function forwardInitialFocus(e: FocusEvent<HTMLElement>) {
  if (e.target !== e.currentTarget) return;
  const root = e.currentTarget;
  (root.querySelector<HTMLElement>('[data-autofocus]') ?? root.querySelector<HTMLElement>(FIRST))?.focus();
}
