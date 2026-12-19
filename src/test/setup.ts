import "@testing-library/jest-dom/vitest";
import { randomFillSync } from "node:crypto";
import { cleanup } from "@testing-library/react";
import { clearMocks } from "@tauri-apps/api/mocks";
import { afterEach, beforeAll } from "vitest";

// Tauri 公式のモック手順(https://v2.tauri.app/develop/tests/mocking/)にある crypto の補完
beforeAll(() => {
  Object.defineProperty(window, "crypto", {
    value: {
      getRandomValues: (buffer: Uint8Array) => randomFillSync(buffer),
    },
  });
});

// jsdom に無い API の補完(@ui-sdk のポップアップ・アニメーション、dnd-kit、スクロール)。
// 詳細は docs/pitfalls/pitfall-20261219-jsdom-ui-sdk-stubs.md
HTMLElement.prototype.showPopover ??= function () {};
HTMLElement.prototype.hidePopover ??= function () {};
Element.prototype.getAnimations ??= () => [];
Element.prototype.scrollIntoView ??= function () {};
// jsdom には配置が無く、checkVisibility / getClientRects が「見えない」を返す。
// @ui-sdk の窓のフォーカスの閉じ込めが Tab の行き先を見つけられず、Tab が窓そのものに戻ってしまう
Element.prototype.checkVisibility = function (this: Element) {
  return !this.closest('[hidden]');
};
window.matchMedia ??= ((query: string) => ({
  matches: false, media: query, onchange: null,
  addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {},
  dispatchEvent: () => false,
})) as typeof window.matchMedia;
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
document.head.append(
  Object.assign(document.createElement('style'), { textContent: '[popover] { display: block !important }' }),
);

// globals: false なので RTL の自動の後片付けが効かない。毎回ここで外す
afterEach(() => {
  cleanup();
  clearMocks();
});
