---
function: 20261219-trash-restore
title: ゴミ箱と復元
status: amended
superseded_by: []
amended_by: [20261219-exp-archived]
supersedes: []
topic: [trash, restore]
summary: 項目をゴミ箱に移し、元の状態に戻し、ゴミ箱(項目とプロジェクト)を空にする
from: ai
---
# ゴミ箱と復元

## 概要

項目は、消さずにいったんゴミ箱に移せます。
ゴミ箱の項目は、ゴミ箱に入る前の状態に戻せます。
ゴミ箱を空にすると、中の項目とゴミ箱のプロジェクトが完全に消えます。この操作だけは元に戻せません。

## ゴミ箱に移す

- 一覧で `Backspace` を押すと、選択中の項目をゴミ箱に移します
- ゴミ箱に入る前の状態を `trashed_from` に記録します
- 完了日時は残すので、EXP は減りません

## 復元

- TRASH の一覧で項目を選んで復元すると、`trashed_from` の状態に戻します
- `trashed_from` が無いときは、inbox に戻します
- 戻る項目は、戻り先の一覧の末尾に並びます

## ゴミ箱を空にする

- TRASH の一覧から、status が trash の項目と、status が trash のプロジェクトをすべて消します
- 消したプロジェクトに属していた項目は消さず、`project_id` を NULL にします
- 消した件数を結果として返します

## プロジェクトの復元

ゴミ箱に移したプロジェクトは、`update_project` で status を戻して復元します。専用のコマンドはありません。

## 関連

- [項目の状態遷移](../state/state-20261219-item-status.md)
- [メイン画面](../screen/screen-20261219-main.md)
- [コマンドの契約](../rule/rule-20261219-command-contract.md)
