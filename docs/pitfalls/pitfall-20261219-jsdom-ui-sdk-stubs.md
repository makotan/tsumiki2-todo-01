---
pitfall: 20261219-jsdom-ui-sdk-stubs
title: jsdom で materia-ui の窓が getAnimations で落ち、Tab が窓から動かない
status: active
superseded_by: []
supersedes: []
topic: [vitest, jsdom, materia-ui]
summary: @ui-sdk は jsdom に無い API を使う。getAnimations・popover・checkVisibility を setup で補う
found: 2026-12-19
resolved_by: ""
---

# jsdom で materia-ui の窓が getAnimations で落ち、Tab が窓から動かない

## 症状

- materia-ui の `Dialog` / `AlertDialog` を開くテストで、テストの後に次の未処理のエラーが出て、Vitest が失敗にします。

  ```
  TypeError: el.getAnimations is not a function
   ❯ whenFinished node_modules/@ui-sdk/core/dist/foundation/motion/presence.js:87:25
  ```

- 窓の中で `user.tab()` を押しても、フォーカスが次の欄に移らず、窓そのもの(`role="dialog"`、`tabindex="-1"`)に戻ります。

## 原因

- materia-ui の部品は `@ui-sdk/react` / `@ui-sdk/core` の上にあり、閉じる動きの終わりを `Element.getAnimations()` で待ちます。jsdom にはこの API がありません。ポップアップは `showPopover` / `hidePopover` も使います。
- 窓のフォーカスの閉じ込め(`foundation/popups/popup.js`)は、Tab の行き先を `isTabbable` で探します。`isTabbable` は `checkVisibility()`(無ければ `getClientRects()`)で見えているかを確かめます。jsdom には配置が無いため、どの欄も「見えない」と判定され、窓の端にいるとみなして窓そのものにフォーカスを戻します。

## 対処

`src/test/setup.ts` で次を補います(`@ui-sdk/core` の `docs/core.md` の「Testing in a Framework」にある補完に、`checkVisibility` を足したもの)。

```ts
HTMLElement.prototype.showPopover ??= function () {};
HTMLElement.prototype.hidePopover ??= function () {};
Element.prototype.getAnimations ??= () => [];
Element.prototype.checkVisibility = function (this: Element) {
  return !this.closest('[hidden]');
};
document.head.append(
  Object.assign(document.createElement('style'), { textContent: '[popover] { display: block !important }' }),
);
```

`matchMedia`・`ResizeObserver`・`scrollIntoView` も同じ場所で補っています。`AudioContext` は補いません。materia-ui の `SoundProvider` は `AudioContext` が無ければ何もしないためです。

## 教訓

- 補完は見た目と動きの代わりにはなりません。窓の Tab の順や効果音は、T7 で実機で確かめます
- `checkVisibility` は `??=` ではなく上書きします。jsdom が将来この API を持っても、配置が無いので false を返すからです

## 出典

- `node_modules/@ui-sdk/core/docs/core.md`(Testing in a Framework)
- `node_modules/@ui-sdk/core/dist/foundation/focus/tabbable.js`
