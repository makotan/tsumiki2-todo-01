---
function: 20261219-trash-restore
title: ゴミ箱と復元
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [trash, restore]
summary: 項目をゴミ箱に移し、元の状態に戻し、ゴミ箱を空にする
from: ai
---
# ゴミ箱と復元

## 概要

項目は、消さずにいったんゴミ箱に移せます。
ゴミ箱の項目は、ゴミ箱に入る前の状態に戻せます。
ゴミ箱を空にすると、中の項目が完全に消えます。この操作だけは元に戻せません。

## ゴミ箱に移す

- 一覧で `Backspace` を押すと、選択中の項目をゴミ箱に移します
- ゴミ箱に入る前の状態を `trashed_from` に記録します
- 完了日時は残すので、EXP は減りません

## 復元

- TRASH の一覧で項目を選んで復元すると、`trashed_from` の状態に戻します
- `trashed_from` が無いときは、inbox に戻します
- 戻る項目は、戻り先の一覧の末尾に並びます

## ゴミ箱を空にする

- TRASH の一覧から、ゴミ箱の項目をすべて消します
- 消した件数を結果として返します

## 関連

- [項目の状態遷移](../state/state-20261219-item-status.md)
- [メイン画面](../screen/screen-20261219-main.md)
- [コマンドの契約](../rule/rule-20261219-command-contract.md)
