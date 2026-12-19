---
screen: 20261219-row-commands
title: 行の操作の窓
status: amended
superseded_by: []
amended_by: [20261219-trash-project-empty]
supersedes: [20261219-main, 20261219-projects]
topic: [menu, projects, trash]
summary: TRASH と PROJECTS の行、DONE/TRASH の下段のプロジェクトの行で Enter を押すと命令の窓を開く。項目の行は詳細の窓のまま
from: ai
---
# 行の操作の窓

## 概要

一覧の行で Enter を押したときの操作を、「命令の窓」という 1 つの型に揃えます。
命令の窓は、行に対してできる操作を並べた小さな窓で、FF7 のアイテム画面の「つかう / いれかえ」に倣います。
TRASH の行、PROJECTS の行、DONE と TRASH の下段のプロジェクトの行に、それぞれの命令を定めます。
操作の入口を 1 つの型に揃えると、覚えることが減り、FF7 らしい感触も出るからです。
項目の行は、これまでどおり詳細の窓を開きます。

## 経緯

承認済みの [メイン画面](screen-20261219-main.md)、[PROJECTS 画面](screen-20261219-projects.md)、[ゴミ箱と復元](../function/function-20261219-trash-restore.md)は、復元・ゴミ箱を空にする操作・プロジェクトの状態を変える操作の入口を決めていませんでした。
計画の決定 D19 で、入口を命令の窓に決めました。
これに伴い、2 つの定めが変わります。メイン画面は「一覧で Enter を押すと項目の詳細の窓が開く」と定めていましたが、TRASH の行では命令の窓を開きます。PROJECTS 画面は「Enter で中の行動の一覧に入る」と定めていましたが、Enter では命令の窓を開き、OPEN を選ぶと中に入ります。
この文書は、メイン画面と PROJECTS 画面に操作を足します。CONFIG 画面の行の命令は [マウスと入力欄の操作](screen-20261219-mouse-and-fields.md) に書きます。

## 共通の動き

- 命令の窓は、↑↓ で選び、Enter で決定し、Esc で閉じます
- どの窓にも、最後に CANCEL を置きます
- 破壊的な命令(EMPTY ALL)は、決定すると確認の窓を出します

## 行ごとの命令

| 行 | Enter で出るもの |
|---|---|
| 項目の一覧の行(INBOX / NEXT / WAITING / SOMEDAY / CALENDAR / DONE と、プロジェクトの中の行動) | [項目の詳細](screen-20261219-item-detail.md)の窓 |
| TRASH の項目の行 | 命令の窓 [RESTORE / EMPTY ALL / CANCEL] |
| PROJECTS の行 | 命令の窓 [OPEN / RENAME / SOMEDAY・ACTIVE / DONE / TRASH / CANCEL] |
| DONE の下段のプロジェクトの行 | 命令の窓 [RESTORE / CANCEL] |
| TRASH の下段のプロジェクトの行 | 命令の窓 [RESTORE / CANCEL] |

各命令の動きは次のとおりです。

| 命令 | 動き |
|---|---|
| RESTORE(項目) | `restore_item` で、ゴミ箱に入る前の状態に戻します |
| EMPTY ALL | 確認の窓を出します。承認すると `empty_trash` を呼び、消した項目の数を表示します |
| OPEN | プロジェクトの中の行動の一覧に入ります |
| RENAME | プロジェクト名を変えます |
| SOMEDAY・ACTIVE | active のプロジェクトでは SOMEDAY を、someday のプロジェクトでは ACTIVE を出し、状態を切り替えます |
| DONE | プロジェクトを done にします |
| TRASH | プロジェクトを trash にします。行動は消しません |
| RESTORE(プロジェクト) | `update_project` で active に戻します |

## PROJECTS の並び

- active のプロジェクトを先に、someday のプロジェクトを後に薄く出します
- done のプロジェクトは DONE の下段に、trash のプロジェクトは TRASH の下段に出します
- 条件の詳細は [一覧の絞り込みの追加](../function/function-20261219-engage-filter-projects.md) にあります

## 関連

- [メイン画面](screen-20261219-main.md)
- [PROJECTS 画面](screen-20261219-projects.md)
- [ゴミ箱と復元](../function/function-20261219-trash-restore.md)
- [一覧の絞り込みの追加](../function/function-20261219-engage-filter-projects.md)
- [マウスと入力欄の操作](screen-20261219-mouse-and-fields.md)
