---
state: 20261219-project-status
title: プロジェクトの状態遷移
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [project, status]
summary: プロジェクトの 4 つの状態。ゴミ箱に移しても行動は消さない
from: ai
---
# プロジェクトの状態遷移

## 概要

プロジェクトは active / someday / done / trash の 4 つの状態を持ちます。
新しく作ったプロジェクトは active です。
プロジェクトを trash にしても、ぶら下がる行動は消さず、そのまま残します。
状態が変わったプロジェクトは、移動先の末尾に並びます。

## 状態

| 状態 | 意味 |
|---|---|
| active | 進めているプロジェクト。PROJECTS に出る |
| someday | いつかやるプロジェクト |
| done | 完了したプロジェクト |
| trash | ゴミ箱に移したプロジェクト |

## 規則

- 次の行動が無いかどうかを判定するのは、active のプロジェクトだけです
- プロジェクトを trash にしても、項目の `project_id` と状態は変えません
- プロジェクトの状態の変更は `update_project` で行います。ゴミ箱からの復元も、専用のコマンドは無く、`update_project` で状態を戻します
- ゴミ箱を空にすると、trash のプロジェクトは消えます。属していた項目は残し、`project_id` を NULL にします

## 関連

- [プロジェクトのモデル](../model/model-20261219-project.md)
- [項目の状態遷移](state-20261219-item-status.md)
- [PROJECTS 画面](../screen/screen-20261219-projects.md)
