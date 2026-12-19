---
function: 20261219-engage-filter
title: 一覧の絞り込み
status: amended
superseded_by: []
amended_by: [20261219-engage-filter-projects]
supersedes: []
topic: [list, filter, context]
summary: 状態ごとの一覧、NEXT のコンテキスト絞り込み、次の行動が無いプロジェクトの判定
from: ai
---
# 一覧の絞り込み

## 概要

一覧の絞り込みは、全件の中から、画面に出す項目やプロジェクトを選ぶ機能です。
全件(完了とゴミ箱を含む)を 1 回で取得し、絞り込みは画面側(TypeScript)の純粋関数でします。
個人用でデータは数千件以内なので、この形で足り、絞り込みを単体でテストできるからです。
NEXT の一覧はコンテキストで絞れます。
次の行動が無いプロジェクトも、この機能で判定します。

## 一覧ごとの条件

| 一覧 | 条件 | 並び |
|---|---|---|
| INBOX | status が inbox | `sort_order` 順 |
| NEXT | status が next | `sort_order` 順 |
| WAITING | status が waiting | `sort_order` 順 |
| SOMEDAY | status が someday | `sort_order` 順 |
| CALENDAR | status が calendar | `date` の昇順 |
| PROJECTS | プロジェクトの status が active | `sort_order` 順 |
| DONE | status が done | `completed_at` の新しい順 |
| TRASH | status が trash | `sort_order` 順(入れた順) |

DONE と TRASH は、並べ替えの対象外です。完了の履歴は新しい順が見やすいからです。
NEXT の一覧には、プロジェクトにぶら下がる行動(status が next)も含めます。

## コンテキストの絞り込み

- NEXT の一覧で、コンテキストを 1 つ選ぶと、その `context_id` を持つ項目だけを出します
- 選びを外すと、すべての項目を出します
- 絞り込み中のコンテキストは、メイン画面の下の情報の帯に表示します

## 次の行動が無いプロジェクト

状態が active で、`status` が next かつ `project_id` が自分の項目が 0 件のプロジェクトです。
PROJECTS の一覧で「NO NEXT ACTION」の印を付けます。

## 関連

- [コンテキストのモデル](../model/model-20261219-context.md)
- [プロジェクトのモデル](../model/model-20261219-project.md)
- [メイン画面](../screen/screen-20261219-main.md)
- [PROJECTS 画面](../screen/screen-20261219-projects.md)
