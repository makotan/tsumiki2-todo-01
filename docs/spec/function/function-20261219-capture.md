---
function: 20261219-capture
title: 収集(Inbox への追加)
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [capture, inbox]
summary: 1 つのキーで、どの画面からでも Inbox に一行で項目を追加する
from: ai
---
# 収集(Inbox への追加)

## 概要

収集は、思いついたことを一行で Inbox に追加する機能です。
どの画面にいても `C` キーか `⌘N` で入力の窓が開き、Enter で追加します。
収集口を 1 つにして数秒で入れられるようにするためです。
窓は追加後も開いたままなので、続けて入力できます。

## 振る舞い

- 追加される項目の状態は inbox で、Inbox の一覧の末尾に並びます
- 題は前後の空白を除きます。空になるときは追加しません
- Enter で追加し、入力欄を空にして窓を開いたままにします
- Esc で窓を閉じます
- `C` キーは、文字を入力する欄の外にいるときだけ効きます。`⌘N` はどこでも効きます

## 関連

- [収集の画面](../screen/screen-20261219-capture.md)
- [キー操作の規則](../rule/rule-20261219-keymap.md)
- [項目のモデル](../model/model-20261219-item.md)
