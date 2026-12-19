---
adr: 20261219-reorder-dnd-kit
title: 並べ替えに dnd-kit を使う
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [view]
summary: ドラッグは dnd-kit、キーの入れ替えは自前。並びは整数の sort_order を id 配列から割り当て直す
from: ai
---
# ADR-20261219-reorder-dnd-kit: 並べ替えに dnd-kit を使う

## 概要

一覧のドラッグの並べ替えには `@dnd-kit/core` と `@dnd-kit/sortable` を使い、キーボードの入れ替えは自前で作ります。
materia-ui に並べ替えの部品が無く、WKWebView の HTML5 ドラッグは挙動が不安定だからです。
並び順は整数の `sort_order` で持ち、新しい並びの id の配列を渡して、渡した項目の値を使い回して割り当て直します。
対象は INBOX / NEXT / PROJECTS / WAITING / SOMEDAY とプロジェクト内の行動で、CALENDAR は対象外です。

## Status

Accepted (2026-12-19)

## Context

- ドラッグとキーボードの両方で並べ替えられるようにします
- materia-ui に並べ替えの部品がありません
- Tauri の WKWebView では、HTML5 のドラッグ操作の挙動が不安定です
- FF7 の入れ替えは「選んで、移動先を選ぶ」手順で、dnd-kit のキーボード操作とは手順が違います

## Decision

- ドラッグは、ポインタイベントで動く dnd-kit を使います。追加の依存です
- キーボードの入れ替えは自前で作ります。`domain` の `swap` と画面の状態で、`S` で掴み、↑↓ で移動先を選び、Enter で入れ替えます
- 並び順は整数の `sort_order` です
- 並べ替えのたびに、新しい並びの id の配列を `reorder_items` / `reorder_projects` に渡し、渡された項目が今持つ値を昇順に並べて割り当て直します。渡していない項目は変えません
- ドラッグの終了時(`onDragEnd`)に、保存のコマンドを呼びます

### 検討した代替

| 案 | 採らなかった理由 |
|---|---|
| HTML5 のドラッグ | WKWebView で挙動が不安定 |
| dnd-kit のキーボード操作をそのまま使う | 手順が FF7 の入れ替えと違う |
| 小数や連結リストで順序を持つ | 整数の振り直しで足り、最小の仕組みで済む |
| 自前でポインタ操作を作る | 作り込みに時間がかかる |

## Consequences

- 依存が 2 つ増えます
- 並べ替えのたびに、対象の項目の `sort_order` を書き換えます。個人用の件数なので問題になりません
- キーとドラッグの 2 つの経路を、それぞれテストします

## 関連

- [並べ替え](../spec/function/function-20261219-reorder.md)
- [アプリの技術構成](20261219-app-stack.md)
