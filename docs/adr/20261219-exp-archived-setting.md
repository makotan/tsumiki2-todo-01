---
adr: 20261219-exp-archived-setting
title: ゴミ箱を空にして消える分の EXP だけを設定に保存する
status: accepted
superseded_by: []
amended_by: []
supersedes: [20261219-local-sqlite-rust]
topic: [storage]
summary: EXP は項目から計算するが、ゴミ箱を空にして消える分だけは setting exp_archived に足して残す
from: ai
---
# ADR-20261219-exp-archived-setting: ゴミ箱を空にして消える分の EXP だけを設定に保存する

## 概要

EXP の累計は、これまでどおり完了した項目の数から計算します。
ただし、ゴミ箱を空にして消える項目の分だけは、消す前に設定 `exp_archived` に足して残します。
片付けで EXP が減ると、EXP を貯める楽しみが損なわれるからです。
保存する値は 1 つで済み、項目から計算する仕組みはそのまま使えます。
対象は EXP の持ち方だけです。SQLite と Rust で保存する判断と、一覧を全件で取る判断は変えません。

## 経緯

[ローカルの保存に Rust と SQLite を使う判断](20261219-local-sqlite-rust.md)は、「EXP は保存せず、完了の件数から計算します」と決めていました。
この決め方のままでは、ゴミ箱を空にした時点で完了済みの項目が消え、累計が減ります。
計画の決定 D17(2026-12-19)で、この減少を認めないことにしました。
この ADR は、元の ADR のうち EXP の 1 行だけを引き直します。

## Status

Accepted (2026-12-19)

## Context

- EXP は、完了のはげみになるように見せるものです
- ゴミ箱を空にすると、完了してからゴミ箱に移した項目も消えます
- 元の ADR は、EXP を保存せず、完了の件数から計算すると決めていました

## Decision

- EXP の累計は、10 × `completed_at` を持つ項目の数 + `exp_archived` で求めます
- `exp_archived` は `settings` 表の key で、整数の文字列です。無いときは 0 とします
- `empty_trash` は、消す項目のうち `completed_at` を持つものの数 × 10 を `exp_archived` に足してから、項目を消します

## Consequences

- ゴミ箱を空にしても、EXP の累計は減りません
- 保存する値が 1 つ増えます
- 完了を取り消すと EXP が減る動きは、元のままです

## 関連

- [ゴミ箱を空にしても減らない EXP](../spec/function/function-20261219-exp-archived.md)
- [設定の key exp_archived の追加](../spec/model/model-20261219-setting-exp-archived.md)
- [Tauri コマンドの契約の追加](../spec/rule/rule-20261219-command-contract-v2.md)
