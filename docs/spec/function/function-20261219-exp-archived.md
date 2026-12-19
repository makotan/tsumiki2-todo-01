---
function: 20261219-exp-archived
title: ゴミ箱を空にしても減らない EXP
status: accepted
superseded_by: []
amended_by: []
supersedes: [20261219-exp-atb, 20261219-trash-restore]
topic: [EXP, trash]
summary: ゴミ箱を空にする前に完了済み項目の EXP を setting exp_archived に足し、累計が減らないようにする
from: ai
---
# ゴミ箱を空にしても減らない EXP

## 概要

ゴミ箱を空にしても、EXP の累計が減らないようにします。
消す項目のうち完了日時を持つものの数に 10 を掛けた値を、設定 `exp_archived` に足してから消します。
片付けで EXP が減ると、EXP を貯める楽しみが損なわれるからです。
保存する値は `exp_archived` の 1 つだけで済みます。
対象は EXP の計算と、ゴミ箱を空にする操作の件数の返し方です。完了の取り消しで EXP が減る規則は変えません。

## 経緯

承認済みの [EXP と ATB ゲージ](function-20261219-exp-atb.md)は「EXP は保存せず、項目からいつも計算する」と定めていました。
この定めのままでは、ゴミ箱を空にした時点で完了済みの項目が消え、累計が減ります。
計画の決定 D17 で、この減少を認めず、消す前に EXP を設定に足す形に決めました。
あわせて決定 D16 で、ゴミ箱を空にしたときに返す件数を、消した項目の数だけにしました。
[ゴミ箱と復元](function-20261219-trash-restore.md)は「消した件数を返す」とだけ書いており、プロジェクトを数えるかが決まっていなかったためです。
この文書は、2 つの文書の該当箇所を引き直します。本文に書かれていない箇所は、元の文書のままです。

## EXP の累計

累計は次の式で求めます。

- EXP の累計 = 10 × `completed_at` を持つ項目の数 + `exp_archived`
- `exp_archived` は整数の文字列で保存します。設定が無いときは 0 とします
- 「EXP は保存せず、いつも項目から計算する」という元の文書の定めは、この式に置き換わります
- 完了を取り消すと `completed_at` が NULL に戻るので、その分の EXP が減る規則は、元の文書のままです

## ゴミ箱を空にするときの手順

1. status が trash の項目のうち、`completed_at` を持つものの数を数えます
2. その数 × 10 を `exp_archived` に足して保存します
3. status が trash の項目と、status が trash のプロジェクトを消します

- 1〜3 は、途中で止まっても EXP が二重に増えたり失われたりしないように、1 つの処理(トランザクション)でします
- 戻り値は、消した項目の数だけです。消したプロジェクトは数えません
- 画面は、この数を「何件消したか」の表示に使います

## 関連

- [EXP と ATB ゲージ](function-20261219-exp-atb.md)
- [ゴミ箱と復元](function-20261219-trash-restore.md)
- [設定のモデルの追加(exp_archived)](../model/model-20261219-setting-exp-archived.md)
- [コマンドの契約の追加](../rule/rule-20261219-command-contract-v2.md)
