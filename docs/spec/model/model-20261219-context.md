---
model: 20261219-context
title: コンテキスト(contexts)のモデル
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [context]
summary: @PC など、行動をする場所や道具の印。名前は一意で、初期値を 4 つ持つ
from: ai
---
# コンテキスト(contexts)のモデル

## 概要

コンテキストは、行動をする場所や道具を表す印(@PC など)で、SQLite の `contexts` 表に保存します。
項目に付けておくと、NEXT の一覧を印で絞り込めます。
初回の起動で 4 つの初期値を入れます。初回から絞り込みを試せるようにするためです。
初期値は CONFIG の画面から消せます。

## 列

| 列 | 型 | NULL | 説明 |
|---|---|---|---|
| id | TEXT | 不可 | UUID。主キー |
| name | TEXT | 不可 | 名前。一意 |

## 初期値

- `@PC`
- `@自宅`
- `@外出`
- `@電話`

## 削除の規則

コンテキストを削除すると、その印が付いていた項目の `context_id` を NULL にします。項目は消しません。

## 関連

- [項目のモデル](model-20261219-item.md)
- [一覧の絞り込み](../function/function-20261219-engage-filter.md)
- [CONFIG 画面](../screen/screen-20261219-config.md)
