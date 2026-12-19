---
state: 20261219-item-status
title: 項目の状態遷移
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [item, status]
summary: 項目の 7 つの状態と遷移の副作用(完了日時と取り消し・戻り先・末尾への追加・日付必須)
from: ai
---
# 項目の状態遷移

## 概要

項目は inbox / next / waiting / someday / calendar / done / trash の 7 つの状態を持ちます。
状態が変わるときの副作用を、1 か所の規則として定めます。
副作用は、完了日時の記録と取り消し、ゴミ箱に入る前の状態の記録、移動先の末尾への追加、日付指定の必須などです。
この規則はアプリの裏側(Rust のコマンド)が守り、画面は規則を破る操作を出しません。

## 状態

| 状態 | 意味 | 一覧 |
|---|---|---|
| inbox | 集めただけで未整理 | INBOX |
| next | 次にやる行動 | NEXT(プロジェクトの行動を含む) |
| waiting | 人の返事や作業を待っている | WAITING |
| someday | いつかやるかもしれない | SOMEDAY |
| calendar | 日付が決まっている | CALENDAR |
| done | 完了 | DONE |
| trash | ゴミ箱 | TRASH |

## 遷移

inbox / next / waiting / someday / calendar の 5 つ(以下、進行中の状態)の間は、どの向きにも移せます。
進行中の状態からは done と trash にも移せます。
done からは、next(完了の取り消し)と trash に移せます。
trash からは、復元でだけ出ます。

| 遷移 | 起きること |
|---|---|
| 状態が変わる(全般) | 項目を移動先の一覧の末尾に並べます |
| → calendar | `date` が必須です。無ければ拒否します |
| → done | `completed_at` に現在の日時を入れます |
| → trash | `trashed_from` に移す前の状態を入れます。`completed_at` は残します |
| done → next(完了の取り消し) | `completed_at` を NULL に戻します。EXP も減ります。押し間違えた完了を戻せるようにするためです |
| waiting から出る | `waiting_for` の値は消さずに残します。戻したときに再入力が要らないようにするためです |
| trash → 復元 | `trashed_from` の状態に戻します。`trashed_from` が無ければ inbox に戻します |

## 関連

- [項目のモデル](../model/model-20261219-item.md)
- [ゴミ箱と復元](../function/function-20261219-trash-restore.md)
- [振り分け](../function/function-20261219-clarify.md)
- [コマンドの契約](../rule/rule-20261219-command-contract.md)
