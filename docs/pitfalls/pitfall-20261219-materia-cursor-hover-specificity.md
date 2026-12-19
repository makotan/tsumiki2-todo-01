---
pitfall: 20261219-materia-cursor-hover-specificity
title: 止めた手(薄いカーソル)に変えたのに、マウスが乗ると明るい手に戻る
status: active
superseded_by: []
supersedes: []
topic: [materia-ui, css, cursor]
summary: ライブラリの :hover の規則は詳細度 0,4,1。親の属性まで書いて上回る。撮影ではクリック後にマウスを外す
found: 2026-12-19
resolved_by: ""
---

# 止めた手(薄いカーソル)に変えたのに、マウスが乗ると明るい手に戻る

## 症状

フォーカスの無い側の手を `.mako-list-item[data-cursor="inactive"]::before { opacity: .4 }` で薄くしたのに、
`tools/ui-shot` の PNG では明るい手のままでした(メニューをクリックして一覧に入った場面)。

## 原因

materia-ui の `.mako-list-item:hover:not([data-disabled]):not(:disabled):before { opacity: 1 }` は詳細度が 0,4,1 で、
こちらの 0,2,1 の規則に勝ちます。撮影の道具がメニューをクリックしたので、マウスがその行に乗ったままでした。

## 対処

- 親の属性まで書いて詳細度をそろえ、後に置く:`.mako-list[data-focused="false"] .mako-list-item[data-cursor="inactive"]::before`
- `tools/ui-shot` の `goto` はクリックの後に `page.mouse.move(2, 2)` で :hover を外す
- `.mako-button` も `::before` に手を持っている(普段は opacity 0)。ボタンに手を出すときは自前の擬似要素を作らず、その `::before` の opacity を上げる
