---
screen: 20261219-projects
title: PROJECTS 画面
status: amended
superseded_by: []
amended_by: [20261219-row-commands]
supersedes: []
topic: [projects]
summary: プロジェクトの一覧。次の行動が無いものに NO NEXT ACTION の印を付ける
from: ai
---
# PROJECTS 画面

## 概要

PROJECTS 画面は、プロジェクトの一覧を出す画面です。
次の行動が 0 件のプロジェクトには「NO NEXT ACTION」の印を付けて、目立たせます。
Enter で、プロジェクトの中の行動の一覧に入ります。
プロジェクトの並びと、プロジェクトの中の行動の並びは、どちらも並べ替えられます。

## 部品

- プロジェクトの一覧(題と、必要なら NO NEXT ACTION の印)
- プロジェクトの中の行動の一覧

## 操作

| 操作 | 結果 |
|---|---|
| ↑↓ | プロジェクトを選ぶ |
| Enter | 中の行動の一覧に入る |
| Esc | 一つ戻る |
| `S` / ドラッグ | 並べ替える |

## 関連

- [プロジェクトのモデル](../model/model-20261219-project.md)
- [プロジェクトの状態遷移](../state/state-20261219-project-status.md)
- [一覧の絞り込み](../function/function-20261219-engage-filter.md)
- [並べ替え](../function/function-20261219-reorder.md)
- [メイン画面](screen-20261219-main.md)
