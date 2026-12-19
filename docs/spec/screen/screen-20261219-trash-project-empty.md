---
screen: 20261219-trash-project-empty
title: TRASH のプロジェクトの行から空にする
status: accepted
superseded_by: []
amended_by: []
supersedes: [20261219-row-commands]
topic: [trash, projects]
summary: TRASH の下段のプロジェクトの行の命令の窓を [RESTORE / EMPTY ALL / CANCEL] にし、プロジェクトだけが残るゴミ箱も空にできる
from: ai
---
# TRASH のプロジェクトの行から空にする

## 概要

TRASH の下段のプロジェクトの行で Enter を押す(またはクリックする)と開く命令の窓を、[RESTORE / EMPTY ALL / CANCEL] にします。
項目の行の命令の窓と同じ並びで、EMPTY ALL を決定すると、項目の行と同じ確認の窓を出します。
承認すると、コマンド `empty_trash` を呼びます。このコマンドは、ゴミ箱の項目に加えて、ゴミ箱のプロジェクトも消します。
ゴミ箱にプロジェクトだけが残っていても、画面から空にできるようにするためです。
DONE の下段のプロジェクトの行は、これまでどおり [RESTORE / CANCEL] のままです。

## 経緯

承認済みの [行の操作の窓](screen-20261219-row-commands.md) は、TRASH の下段のプロジェクトの行を [RESTORE / CANCEL] と定めていました。
この定めでは、ゴミ箱に項目が無くプロジェクトだけが残ると、空にする入口がありません。
計画の決定 D23 の (a) で、この行にも EMPTY ALL を足すことにしました。
この文書は、その表の 1 行だけを引き直します。ほかの行と命令の動きは、行の操作の窓のままです。

## 命令の窓

| 行 | Enter で出るもの |
|---|---|
| TRASH の下段のプロジェクトの行 | 命令の窓 [RESTORE / EMPTY ALL / CANCEL] |

- RESTORE は `update_project` で active に戻します
- EMPTY ALL は確認の窓を出し、承認すると `empty_trash` を呼んで、消した項目の数を表示します
- 窓の共通の動き(↑↓・Enter・Esc、最後に CANCEL)は行の操作の窓のままです

## 関連

- [行の操作の窓](screen-20261219-row-commands.md)
- [ゴミ箱と復元](../function/function-20261219-trash-restore.md)
