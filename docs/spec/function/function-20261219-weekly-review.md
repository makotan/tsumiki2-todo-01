---
function: 20261219-weekly-review
title: 週次レビュー
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [review, GTD]
summary: 3 段階の案内で全部の一覧を見直し、最後のレビュー日時を記録する
from: ai
---
# 週次レビュー

## 概要

週次レビューは、全部の一覧を漏れなく見直すための案内の機能です。
3 つの段階を順に案内し、最後に完了を押すと、その日時を最後のレビュー日として保存します。
最後のレビュー日は、メイン画面の下の情報の帯に表示します。

## 3 つの段階

| 段階 | 内容 | 見せる一覧 |
|---|---|---|
| 1 | 頭を空にする | INBOX |
| 2 | 予定・プロジェクト・行動・連絡待ちを見直す | CALENDAR / PROJECTS / NEXT / WAITING |
| 3 | いつかを見直す | SOMEDAY |

## 振る舞い

- 各段階で、対象の一覧を見せます。→ で次の段階に進みます
- 最後の段階で「COMPLETE」を選ぶと、現在の日時を ISO 日時で `last_review_at` に保存します
- COMPLETE を選ばずに終えたときは、`last_review_at` を変えません

## 関連

- [REVIEW 画面](../screen/screen-20261219-review.md)
- [設定のモデル](../model/model-20261219-setting.md)
- [一覧の絞り込み](function-20261219-engage-filter.md)
