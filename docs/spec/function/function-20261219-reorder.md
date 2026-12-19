---
function: 20261219-reorder
title: 並べ替え(ドラッグとキーの入れ替え)
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [reorder, drag]
summary: 各一覧をドラッグまたはキーで入れ替え、並び順を保存する。CALENDAR は対象外
from: ai
---
# 並べ替え(ドラッグとキーの入れ替え)

## 概要

並べ替えは、一覧の項目の順序を、ドラッグかキーボードで変えて保存する機能です。
対象は INBOX / NEXT / PROJECTS / WAITING / SOMEDAY と、プロジェクトの中の行動です。
CALENDAR は日付順に並ぶので対象外です。
どちらの操作でも、並べ替えたあとの id の並びを渡して、順序を保存します。

## ドラッグ

- マウスで項目をつかみ、動かして放すと並びが変わります
- 放した時点で、新しい並びの id の配列を保存します

## キーボードの入れ替え

1. 一覧で `S` を押すと、選択中の項目をつかみます。手のカーソルが 2 つ出ます
2. ↑↓ で移動先の項目を選びます
3. Enter で、つかんだ項目と移動先を入れ替えます
4. Esc で取りやめます。並びは変わりません

## 保存

- `sort_order` は整数で、新しい並びの id の配列の順に、0 から振り直します
- 項目は `reorder_items`、プロジェクトは `reorder_projects` を呼びます
- 状態が変わった項目は、移動先の一覧の末尾に並びます

## 関連

- [メイン画面](../screen/screen-20261219-main.md)
- [キー操作の規則](../rule/rule-20261219-keymap.md)
- [コマンドの契約](../rule/rule-20261219-command-contract.md)
- [並べ替えに dnd-kit を使う判断](../../adr/20261219-reorder-dnd-kit.md)
