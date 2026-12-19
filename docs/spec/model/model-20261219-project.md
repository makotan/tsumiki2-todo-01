---
model: 20261219-project
title: プロジェクト(projects)のモデル
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [project]
summary: 複数の行動をまとめるプロジェクトを表すモデル。題・状態・並び順を持つ
from: ai
---
# プロジェクト(projects)のモデル

## 概要

プロジェクトは、手順が複数ある取り組みを表すモデルで、SQLite の `projects` 表に保存します。
プロジェクトには、項目(行動)がぶら下がります。
状態は `active` / `someday` / `done` / `trash` の 4 つです。
プロジェクトをゴミ箱に移しても、ぶら下がる行動は消しません。

## 列

| 列 | 型 | NULL | 説明 |
|---|---|---|---|
| id | TEXT | 不可 | UUID。主キー |
| title | TEXT | 不可 | 題。前後の空白を除いて 1 文字以上 |
| status | TEXT | 不可 | `active` / `someday` / `done` / `trash` のどれか |
| sort_order | INTEGER | 不可 | 並び順。小さいほど上 |
| created_at | TEXT | 不可 | 作成日時 |

## 次の行動が無いプロジェクト

状態が `active` で、`next` の項目が 0 件のプロジェクトを、次の行動が無いプロジェクトと呼びます。
PROJECTS の一覧は、この印を「NO NEXT ACTION」として目立たせます。

## 関連

- [項目のモデル](model-20261219-item.md)
- [プロジェクトの状態遷移](../state/state-20261219-project-status.md)
- [一覧の絞り込み](../function/function-20261219-engage-filter.md)
