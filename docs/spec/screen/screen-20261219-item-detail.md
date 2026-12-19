---
screen: 20261219-item-detail
title: 項目の詳細の画面
status: amended
superseded_by: []
amended_by: [20261219-mouse-and-fields]
supersedes: []
topic: [item, edit]
summary: 項目を編集する窓。題・メモ・状態・プロジェクト・コンテキスト・日付・相手を直せる
from: ai
---
# 項目の詳細の画面

## 概要

項目の詳細の画面は、1 件の項目を編集する窓です。
一覧で項目を選んで Enter を押すと開きます。
題・メモ・状態・プロジェクト・コンテキスト・日付・相手を直せます。
状態を calendar にするときは、日付が必要です。

## 項目

| 項目 | 内容 |
|---|---|
| 題 | 1 文字以上 |
| メモ | 自由な文章 |
| 状態 | inbox / next / waiting / someday / calendar / done / trash |
| プロジェクト | 所属するプロジェクト(なしにもできる) |
| コンテキスト | 付ける印(なしにもできる) |
| 日付 | `YYYY-MM-DD`。状態が calendar のときは必須 |
| 相手 | 連絡待ちの相手の名前 |

状態の選びには、状態遷移の規則で移せる状態だけを出します。
done の項目で選べるのは、next(完了の取り消し)と trash だけです。
trash の項目の状態は、この窓では変えません。trash の項目は、復元で戻します。

## 操作

| 操作 | 結果 |
|---|---|
| Enter | 入力した内容を保存して閉じる |
| Esc | 保存せずに閉じる |
| `Space`(窓を開く前の一覧で) | 項目を完了にする |
| `Backspace`(窓を開く前の一覧で) | 項目をゴミ箱に移す |

## 関連

- [項目の状態遷移](../state/state-20261219-item-status.md)
- [項目のモデル](../model/model-20261219-item.md)
- [ゴミ箱と復元](../function/function-20261219-trash-restore.md)
- [メイン画面](screen-20261219-main.md)
