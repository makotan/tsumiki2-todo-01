---
model: 20261219-setting-exp-archived
title: 設定の key exp_archived の追加
status: accepted
superseded_by: []
amended_by: []
supersedes: [20261219-setting, 20261219-item]
topic: [setting, EXP]
summary: 設定に key exp_archived を足す。ゴミ箱を空にして消えた項目の EXP を持ち、内部でだけ書く
from: ai
---
# 設定の key exp_archived の追加

## 概要

設定(`settings` 表)に、key `exp_archived` を足します。
これは、ゴミ箱を空にして消えた項目が稼いだ EXP の合計を持つ値です。
EXP の累計がゴミ箱の片付けで減らないようにするために設けます。
value は整数を表す文字列で、設定が無いときは 0 として扱います。
この key は `empty_trash` が内部で書くだけで、画面側からは書きません。
あわせて、項目のモデルの「EXP は保存しません」という定めを、この key の分だけ引き直します。

## 経緯

承認済みの [設定のモデル](model-20261219-setting.md)は、key を `sound_enabled` と `last_review_at` の 2 つとしていました。
計画の決定 D17 で、ゴミ箱を空にしても EXP が減らないようにする方針を決めました。
その値を保存する場所が必要になったので、key を 1 つ足します。
列の定義と、既存の 2 つの key は変えません。

[項目のモデル](model-20261219-item.md)は、「EXP の導出」の節で「EXP は保存しません」と定めていました。
key `exp_archived` を足すと、この定めと食い違います。
そのため、項目のモデルのうち、この 1 文だけを引き直します。

## key の追加

| key | value | 説明 |
|---|---|---|
| `exp_archived` | 整数の文字列(10 の倍数) | ゴミ箱を空にして消えた、完了済みの項目の EXP の合計。無いときは 0 |

- 値は `empty_trash` が、消す項目のうち `completed_at` を持つものの数 × 10 を足して更新します
- 画面側は、`set_setting` でこの key を書きません。読むだけです
- 使い方の詳細は [ゴミ箱を空にしても減らない EXP](../function/function-20261219-exp-archived.md) にあります

## 項目のモデルの「EXP の導出」の引き直し

項目のモデルの「EXP の導出」の節は、次のように読み替えます。

- EXP の累計は、10 × `completed_at` を持つ項目の数 + `exp_archived` で求めます
- `items` 表に EXP を保存しない点は、元の文書のままです
- ゴミ箱に移しただけの項目は `completed_at` を残すので EXP が減らない点も、元の文書のままです

## 関連

- [設定のモデル](model-20261219-setting.md)
- [項目のモデル](model-20261219-item.md)
- [ゴミ箱を空にしても減らない EXP](../function/function-20261219-exp-archived.md)
