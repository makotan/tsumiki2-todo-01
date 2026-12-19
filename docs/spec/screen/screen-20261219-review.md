---
screen: 20261219-review
title: REVIEW 画面
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [review]
summary: 週次レビューの 3 段階を順に案内し、最後に COMPLETE で記録する窓
from: ai
---
# REVIEW 画面

## 概要

REVIEW 画面は、週次レビューの 3 段階を順に案内する窓です。
各段階で対象の一覧を見せ、→ で次の段階に進みます。
最後の段階で「COMPLETE」を選ぶと、最後のレビュー日を保存します。

## 部品

- 現在の段階の見出しと説明
- 対象の一覧
- 最後の段階の「COMPLETE」

## 操作

| 操作 | 結果 |
|---|---|
| → | 次の段階に進む |
| ← または Esc | 一つ前の段階に戻る。最初の段階では手順を閉じる(閉じるまでに保存したものは残る) |
| Enter(COMPLETE で) | `last_review_at` を保存して窓を閉じる |

## 関連

- [週次レビュー](../function/function-20261219-weekly-review.md)
- [設定のモデル](../model/model-20261219-setting.md)
- [メイン画面](screen-20261219-main.md)
