---
rule: 20261219-keymap
title: キー操作の規則
status: amended
superseded_by: []
amended_by: [20261219-keymap-v2]
supersedes: []
topic: [keymap, keyboard]
summary: 共通のキー割り当て。矢印・Enter・Esc に加え、C・P・Space・Backspace・S
from: ai
---
# キー操作の規則

## 概要

アプリは、キーボードだけで全部を操作できるようにします。
共通の割り当ては、矢印で移動、Enter で決定、Esc で一つ戻るです。
そのうえで、収集は `C`、振り分けは `P`、完了は `Space`、ゴミ箱は `Backspace`、入れ替えは `S` です。
どの操作も、マウスのクリックとドラッグでも同じことができます。

## 割り当て

| キー | 動作 | 条件 |
|---|---|---|
| ↑↓←→ | 移動する | |
| Enter | 決定する(詳細を開く、保存する、入れ替えを確定する) | |
| Esc | 一つ戻る(窓を閉じる、取りやめる) | |
| `C` | 収集の窓を開く | 文字を入力する欄の外にいるとき |
| `⌘N` | 収集の窓を開く | どこでも |
| `P` | 振り分けを始める | INBOX の一覧で |
| `Space` | 選択中の項目を完了にする | 項目の一覧で(DONE と TRASH を除く) |
| `Backspace` | 選択中の項目をゴミ箱に移す | 項目の一覧で(TRASH を除く) |
| `S` | 選択中の項目をつかむ(入れ替えを始める) | 並べ替えの対象の一覧で(INBOX / NEXT / PROJECTS / WAITING / SOMEDAY と、プロジェクトの中の行動) |

手順(振り分け・REVIEW)の途中の Esc は、1 つ前の質問・段階に戻ります。
最初の質問・段階で押すと、手順を閉じます。

## マウスの対応

| マウス | 動作 |
|---|---|
| クリック | 選ぶ・決定する |
| ドラッグ | 一覧の項目を並べ替える |

## 関連

- [収集](../function/function-20261219-capture.md)
- [振り分け](../function/function-20261219-clarify.md)
- [並べ替え](../function/function-20261219-reorder.md)
- [ゴミ箱と復元](../function/function-20261219-trash-restore.md)
- [メイン画面](../screen/screen-20261219-main.md)
