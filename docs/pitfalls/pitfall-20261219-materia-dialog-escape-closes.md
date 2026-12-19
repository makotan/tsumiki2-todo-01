---
pitfall: 20261219-materia-dialog-escape-closes
title: materia-ui の Dialog は Esc で必ず閉じ、手順を 1 つ戻せない
status: active
superseded_by: []
supersedes: []
topic: [materia-ui, dialog, keyboard]
summary: Esc は document の keydown で閉じる。窓の中の onKeyDown で preventDefault すると閉じない
found: 2026-12-19
resolved_by: ""
---

# materia-ui の Dialog は Esc で必ず閉じ、手順を 1 つ戻せない

## 症状

振り分けの窓(D14)で、途中の質問で Esc を押すと、1 つ前の質問に戻らず、窓ごと閉じます。`onOpenChange(false)` が呼ばれます。

## 原因

`@ui-sdk` の窓は、document に付けた keydown(`foundation/platform/layers.js` の `escapeTop`)で、いちばん上の窓を Esc で閉じます。ただし `event.defaultPrevented` が立っていれば何もしません。React の onKeyDown はルートの要素で受けるので、document の keydown より先に走ります。

## 対処

`DialogContent` の `onKeyDown` で Esc を受け、`e.preventDefault()` してから、自分で 1 つ戻します(最初の質問なら自分で閉じる)。`src/ui/clarify/ClarifyDialog.tsx` を参照。

```tsx
const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
  if (e.key !== 'Escape' || e.nativeEvent.isComposing) return;
  e.preventDefault(); // ライブラリの窓は defaultPrevented を見て閉じない
  goBack();
};
```

## 教訓

- 窓を開いたまま中身を差し替える(段階が進む)と、`forwardInitialFocus` は窓が開いたときにしか効きません。段階が変わるたびに `[data-autofocus]` へ自分でフォーカスを移します(`useStepFocus`)
- 窓の外(REVIEW など、全体の keydown で動く画面)のボタンは、クリックでフォーカスを取ると、次の Enter がボタンの押下と全体の Enter の 2 回に効きます。`onMouseDown` で `preventDefault` してフォーカスを動かさないようにします

## 出典

- `node_modules/@ui-sdk/core/dist/foundation/platform/layers.js`(`escapeTop`)
