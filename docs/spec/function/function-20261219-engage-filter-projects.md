---
function: 20261219-engage-filter-projects
title: 一覧の絞り込みの追加(プロジェクトの行と行動)
status: accepted
superseded_by: []
amended_by: []
supersedes: [20261219-engage-filter]
topic: [list, filter, project]
summary: プロジェクトの中の行動は done と trash を除き、PROJECTS は active の後に someday を出す
from: ai
---
# 一覧の絞り込みの追加(プロジェクトの行と行動)

## 概要

一覧の絞り込みに、プロジェクトに関わる 2 つの条件を足します。
プロジェクトの中の行動の一覧には、done と trash の項目を出さず、`sort_order` 順に並べます。
PROJECTS の一覧は active を先に、someday を後に出します。done と trash のプロジェクトは、DONE と TRASH の一覧の下段に出します。
終わったものを日常の一覧から外しつつ、見失わずに戻せるようにするためです。
項目の一覧の条件と、次の行動が無いプロジェクトの判定は変えません。

## 経緯

承認済みの [一覧の絞り込み](function-20261219-engage-filter.md)は、PROJECTS に active だけを出すと定めていました。
プロジェクトの中の行動の条件は書かれていませんでした。
計画の決定 D18 で行動の条件を決め、決定 D19 で、someday・done・trash のプロジェクトの置き場所を決めました。
この文書は、元の文書の表のうち PROJECTS の行を引き直し、行動の一覧の行を足します。

## 追加と変更の条件

| 一覧 | 条件 | 並び |
|---|---|---|
| プロジェクトの中の行動 | `project_id` が選んだプロジェクトで、status が done でも trash でもない項目 | `sort_order` 順 |
| PROJECTS | active のプロジェクトを先に、someday のプロジェクトを後に出す。someday は薄く出す | それぞれ `sort_order` 順 |
| DONE の下段 | status が done のプロジェクト | `sort_order` 順 |
| TRASH の下段 | status が trash のプロジェクト | `sort_order` 順 |

- DONE と TRASH では、項目の一覧の下にプロジェクトの一覧を続けて出します
- 次の行動が無いプロジェクトの印を付けるのは、元の文書のとおり active のプロジェクトだけです

## 関連

- [一覧の絞り込み](function-20261219-engage-filter.md)
- [プロジェクトの状態遷移](../state/state-20261219-project-status.md)
- [行の操作の窓](../screen/screen-20261219-row-commands.md)
