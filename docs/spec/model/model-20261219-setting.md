---
model: 20261219-setting
title: 設定(settings)のモデル
status: amended
superseded_by: []
amended_by: [20261219-setting-exp-archived]
supersedes: []
topic: [setting]
summary: アプリの設定を key と value で保存するモデル。音のオン/オフと最後のレビュー日時
from: ai
---
# 設定(settings)のモデル

## 概要

設定は、アプリの設定値を key と value の組で保存するモデルで、SQLite の `settings` 表に保存します。
使う key は、音のオン/オフを表す `sound_enabled` と、最後のレビューの日時を表す `last_review_at` の 2 つです。
value はどちらも文字列で保存します。

## 列

| 列 | 型 | NULL | 説明 |
|---|---|---|---|
| key | TEXT | 不可 | 設定の名前。主キー |
| value | TEXT | 不可 | 設定の値 |

## key の一覧

| key | value | 説明 |
|---|---|---|
| `sound_enabled` | `true` / `false` | 効果音を鳴らすか |
| `last_review_at` | ISO 日時 | 週次レビューを最後に完了した日時 |

## 関連

- [音の設定](../function/function-20261219-sound-setting.md)
- [週次レビュー](../function/function-20261219-weekly-review.md)
