---
request: 20261219-gtd-todo
title: FF7 の操作感を持つ GTD todo アプリ(QUESTLOG)
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [GTD, todo, FF7]
summary: 自分の Mac で使う GTD の todo アプリ。FF7 風のメニュー操作で、収集から実行までを回す
from: user
---
# FF7 の操作感を持つ GTD todo アプリ(QUESTLOG)

## 概要

自分の Mac で毎日使う、個人用の todo アプリ QUESTLOG を作ります。
目的は、GTD(Getting Things Done)のサイクル、つまり集める・振り分ける・整理する・見直す・実行するを、負担なく回すことです。
FF7 のメニュー操作の感触は、毎日触る道具を楽しくして続けやすくするために取り入れます。
同期・通知・繰り返しタスク・資料置き場・OS 全体のショートカットは対象外です。
利用者は作った本人だけなので、権限の区別(role)は設けません。

## 目的

自分の Mac で毎日使う個人用の todo アプリです。
GTD のサイクルを、負担なく回せることが目的です。
FF7 のメニュー操作の感触は、毎日触る道具を楽しくし、続けやすくするためのものです。

## 成り立つ条件

- C1. 思いついたことを、どの画面からでも数秒で Inbox に入れられる(収集口は 1 つ)
- C2. Inbox を 1 件ずつ、GTD の判断の順に迷わず振り分けられる
- C3. 振り分けた先の一覧(NEXT / PROJECTS / WAITING / SOMEDAY / CALENDAR)から、今やることを選べる。NEXT はコンテキストで絞れる
- C4. 週次レビューで、全部の一覧を漏れなく見直せる
- C5. キーボードだけで全部操作でき、カーソル・効果音・青いウィンドウで FF7 のメニューの感触がある
- C6. データは再起動しても残り、手元だけで完結する
- C7. 一覧の並び順を、ドラッグとキーボードの両方で変えられる

## 要望

2026-12-19 にユーザが確認した最終の要望です。

1. Tauri v2 のデスクトップアプリ。画面は React 19 + `@bruceblay/materia-ui`。ツールの版は mise で固定する
2. データは端末内の SQLite に保存し、再起動しても残る。同期・アカウントは無し
3. 収集:1 つのキーで、どの画面からでも Inbox に一行で追加できる
4. 振り分けの手順:Inbox の項目を 1 件ずつ、「行動が要るか → 2 分で終わるか → 人に任せるか → 日付が決まっているか → 手順が複数あるか」の順に質問して、行き先(ゴミ箱・いつか・完了・連絡待ち・日付指定・プロジェクト・次の行動)を決める
5. 一覧:INBOX / NEXT / PROJECTS / WAITING(相手の名前付き)/ SOMEDAY / CALENDAR、完了、ゴミ箱(元に戻せる)
6. プロジェクト:複数の行動がぶら下がる。次の行動が無いプロジェクトを目立たせる
7. コンテキスト(@PC など)を付けられ、NEXT を絞り込める
8. 週次レビュー:3 段階(頭を空にする/予定・プロジェクト・行動・連絡待ちを見直す/いつかを見直す)を案内し、最後のレビュー日を記録・表示する
9. キーボードだけで全部操作できる(矢印・Enter・Esc)。マウスでも操作できる
10. カーソル移動・決定・取り消しで効果音。音のオン/オフを切り替えて保存できる
11. 完了で EXP が貯まり累計を表示。期限が近い項目は ATB ゲージで残り時間を見せる
12. メニュー名は英語の大文字、説明と todo は日本語(日本語は読みやすい別フォント)
13. 個人利用。ライブラリ同梱のフォント・効果音をそのまま使う。音源をリポジトリに置かない
14. FF7 のキャラクター名・画像・音楽は使わない。アプリ名は独自(`QUESTLOG`)
15. 並べ替え:各一覧(INBOX / NEXT / PROJECTS / WAITING / SOMEDAY、プロジェクト内の行動)をドラッグで並べ替え、順序を保存する。キーボードでも「選んで→移動先を選ぶ」で入れ替えられる。CALENDAR は日付順で対象外

## 対象外

次のものは入れません。

- 同期
- 通知
- 繰り返しタスク
- 資料置き場
- OS 全体のショートカット

## 権限(role)

利用者は 1 人だけなので、`docs/spec/role/` は作りません。

## 関連

- [項目のモデル](../model/model-20261219-item.md)
- [プロジェクトのモデル](../model/model-20261219-project.md)
- [コンテキストのモデル](../model/model-20261219-context.md)
- [設定のモデル](../model/model-20261219-setting.md)
- [項目の状態遷移](../state/state-20261219-item-status.md)
- [プロジェクトの状態遷移](../state/state-20261219-project-status.md)
- [収集](../function/function-20261219-capture.md)
- [振り分け](../function/function-20261219-clarify.md)
- [一覧の絞り込み](../function/function-20261219-engage-filter.md)
- [並べ替え](../function/function-20261219-reorder.md)
- [週次レビュー](../function/function-20261219-weekly-review.md)
- [ゴミ箱と復元](../function/function-20261219-trash-restore.md)
- [EXP と ATB](../function/function-20261219-exp-atb.md)
- [音の設定](../function/function-20261219-sound-setting.md)
- [キー操作の規則](../rule/rule-20261219-keymap.md)
- [コマンドの契約](../rule/rule-20261219-command-contract.md)
