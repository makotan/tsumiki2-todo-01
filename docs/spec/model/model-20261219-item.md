---
model: 20261219-item
title: 項目(items)のモデル
status: amended
superseded_by: []
amended_by: [20261219-setting-exp-archived]
supersedes: []
topic: [item]
summary: todo の 1 件を表すモデル。題・状態・所属・日付・並び順・完了日時などを持つ
from: ai
---
# 項目(items)のモデル

## 概要

項目(item)は、todo の 1 件を表すモデルで、SQLite の `items` 表に保存します。
題と状態のほか、所属するプロジェクト、コンテキスト、連絡待ちの相手、日付、並び順、完了日時を持ちます。
状態によって必要な列が変わる規則は、状態遷移の仕様で定めます。
EXP は項目の完了日時から計算するだけで、この表には保存しません。

## 列

| 列 | 型 | NULL | 説明 |
|---|---|---|---|
| id | TEXT | 不可 | UUID。主キー |
| title | TEXT | 不可 | 題。前後の空白を除いて 1 文字以上 |
| notes | TEXT | 不可 | メモ。初期値は空文字 |
| status | TEXT | 不可 | `inbox` / `next` / `waiting` / `someday` / `calendar` / `done` / `trash` のどれか |
| project_id | TEXT | 可 | 所属するプロジェクトの id |
| context_id | TEXT | 可 | 付けたコンテキストの id |
| waiting_for | TEXT | 可 | 連絡待ちの相手の名前 |
| date | TEXT | 可 | `YYYY-MM-DD` 形式の日付 |
| sort_order | INTEGER | 不可 | 並び順。小さいほど上 |
| created_at | TEXT | 不可 | 作成日時 |
| completed_at | TEXT | 可 | 完了にした日時。ゴミ箱に移しても残す |
| trashed_from | TEXT | 可 | ゴミ箱に入る前の status |

## 制約

- `status` が `calendar` の項目は `date` を持ちます
- `waiting_for` は、status が `waiting` でも必須にしません。状態が変わっても値は消しません
- `completed_at` があるかどうかが、EXP の対象かどうかを決めます
- `trashed_from` はゴミ箱に入れたときに入り、復元の戻り先になります
- `sort_order` は整数で、並べ替えのたびに、渡された項目の値を使い回して割り当て直します

## EXP の導出

EXP は保存しません。`completed_at` を持つ項目 1 件につき 10 EXP として、件数から計算します。
ゴミ箱に移した項目も `completed_at` を残すので、EXP は減りません。

## 関連

- [項目の状態遷移](../state/state-20261219-item-status.md)
- [プロジェクトのモデル](model-20261219-project.md)
- [コンテキストのモデル](model-20261219-context.md)
- [EXP と ATB](../function/function-20261219-exp-atb.md)
- [コマンドの契約](../rule/rule-20261219-command-contract.md)
