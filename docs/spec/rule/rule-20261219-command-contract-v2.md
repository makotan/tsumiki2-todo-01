---
rule: 20261219-command-contract-v2
title: Tauri コマンドの契約の追加(settings・エラー・empty_trash)
status: accepted
superseded_by: []
amended_by: []
supersedes: [20261219-command-contract]
topic: [command, tauri]
summary: list_all の settings は key→value の対応、拒否は日本語の文字列、empty_trash は項目数を返し EXP を保存する
from: ai
---
# Tauri コマンドの契約の追加(settings・エラー・empty_trash)

## 概要

画面側と Rust 側のコマンドの契約のうち、3 つの点を決めます。
`list_all` が返す `settings` は、key から value への対応(JSON のオブジェクト)にします。
コマンドが操作を拒否するときは、理由を表す日本語の文字列で返します。
`empty_trash` は、消した項目の数を返し、消す前に EXP を設定に保存します。
画面が key で引くだけで済み、エラーをそのまま画面に出せるようにするためです。

## 経緯

承認済みの [Tauri コマンドの契約](rule-20261219-command-contract.md)は、`settings` の形と拒否の形を決めていませんでした。
`empty_trash` の戻り値も「消した件数」とだけ書いていました。
この契約は、Rust 側と画面側を並行で作るときの境界です。そのため、計画の決定 D15・D16・D17 で次のように決めました。
元の契約の表のうち、ここに書かない行と規則は変えません。

## settings の形(D15)

- `list_all` の戻り値の `settings` は、`{ "sound_enabled": "true", "last_review_at": "…" }` のような、key から value への対応です
- value は文字列のままで、画面側が型を変えます
- 保存されていない key は、対応に含めません

## 拒否のときのエラー(D15)

- コマンドは、規則で受け付けない操作を拒否するとき、理由を表す日本語の文字列を返します(例:「題は 1 文字以上にしてください」)
- 画面側は、この文字列を加工せずに画面に出せます
- 拒否の条件は、元の契約と、項目・プロジェクトの状態遷移の規則のとおりです

## empty_trash(D16・D17)

| 項目 | 内容 |
|---|---|
| 戻り値 | `number`。消した項目の数だけで、プロジェクトは数えません |
| 内部の処理 | 消す項目のうち `completed_at` を持つものの数 × 10 を、設定 `exp_archived` に足してから消します |

- 手順と EXP の式は [ゴミ箱を空にしても減らない EXP](../function/function-20261219-exp-archived.md) で定めます
- 画面側は `exp_archived` を `set_setting` で書きません

## 関連

- [Tauri コマンドの契約](rule-20261219-command-contract.md)
- [ゴミ箱を空にしても減らない EXP](../function/function-20261219-exp-archived.md)
- [設定の key exp_archived の追加](../model/model-20261219-setting-exp-archived.md)
