---
pitfall: 20261219-materia-dialog-autofocus
title: materia-ui の Dialog を開いても、autoFocus の欄にフォーカスが来ない
status: active
superseded_by: []
supersedes: []
topic: [materia-ui, focus, dialog]
summary: open で開いた Dialog は窓そのものにフォーカスを置く。窓の onFocus で最初の欄に移す
found: 2026-12-19
resolved_by: ""
---

# materia-ui の Dialog を開いても、autoFocus の欄にフォーカスが来ない

## 症状

`<Dialog open>` の中の `<Input autoFocus />` にフォーカスが来ません。`document.activeElement` は窓そのもの(`role="dialog"`、`tabindex="-1"` の `DialogContent`)です。収集の窓で、開いてすぐに文字を打てません。

## 原因

`@ui-sdk` の窓は、開いたあとにフォーカスを自分で動かします。`open` で開いたとき(トリガーのボタンを押していないとき)は、窓そのものにフォーカスを置きます。React の `autoFocus` は描いた瞬間に効きますが、そのあと窓に上書きされます。materia-ui の `DialogContent` は `@ui-sdk` の `initialFocus` を型で受けません。

## 対処

`src/ui/dialogFocus.ts` の `forwardInitialFocus` を `DialogContent` の `onFocus` に渡します。窓そのものにフォーカスが来たら、`data-autofocus` の付いた欄(無ければ最初の欄)に移します。

```tsx
<DialogContent onFocus={forwardInitialFocus}>
  <Input data-autofocus ... />
</DialogContent>
```

行の操作の窓(`CommandWindow`)では、`Command` の最初の命令(`tabindex="0"` の行)に移ります。

## 教訓

T6 で窓を足すときも、`autoFocus` ではなく `onFocus={forwardInitialFocus}` と `data-autofocus` を使います。
