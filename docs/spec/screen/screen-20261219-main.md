---
screen: 20261219-main
title: メイン画面
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [main, menu]
summary: 右にコマンドの一覧、左に選んだ一覧のウィンドウ、下に情報の帯を持つ画面
from: ai
---
# メイン画面

## 概要

メイン画面は、アプリを開いたときに出る基本の画面です。
右にコマンドの一覧、左に選んだ一覧のウィンドウ、下に情報の帯を置きます。
青いウィンドウと手のカーソルで、FF7 のメニューの見た目にします。
メニュー名は英語の大文字、項目の題と説明は日本語で表示します。

## コマンドの一覧

右に、次の順で並べます。

1. INBOX
2. NEXT
3. PROJECTS
4. WAITING
5. SOMEDAY
6. CALENDAR
7. REVIEW
8. DONE
9. TRASH
10. CONFIG

## 一覧のウィンドウ

- 左のウィンドウに、選んだ一覧の項目を出します
- 一覧で Enter を押すと、[項目の詳細](screen-20261219-item-detail.md)の窓が開きます
- `Space` で完了、`Backspace` でゴミ箱、`S` で入れ替え、`P`(INBOX で)で振り分けを始めます
- DONE は完了の新しい順、TRASH は入れた順に並び、どちらも並べ替えられません
- 日付が 7 日以内の項目には、ATB ゲージを出します
- NEXT では、コンテキストで絞り込めます
- PROJECTS は [PROJECTS 画面](screen-20261219-projects.md)、REVIEW は [REVIEW 画面](screen-20261219-review.md)、CONFIG は [CONFIG 画面](screen-20261219-config.md)に移ります

## 情報の帯

下に、次の 3 つを出します。

- EXP の累計
- 最後のレビュー日
- NEXT の絞り込み中のコンテキスト(絞り込んでいるとき)

## 関連

- [収集の画面](screen-20261219-capture.md)
- [一覧の絞り込み](../function/function-20261219-engage-filter.md)
- [並べ替え](../function/function-20261219-reorder.md)
- [EXP と ATB](../function/function-20261219-exp-atb.md)
- [キー操作の規則](../rule/rule-20261219-keymap.md)
