---
rule: 20261219-command-contract
title: Tauri コマンドの契約
status: amended
superseded_by: []
amended_by: [20261219-command-contract-v2]
supersedes: []
topic: [command, tauri]
summary: 画面側と Rust 側のコマンドの名前・引数・戻り値・規則。キーは camelCase
from: ai
---
# Tauri コマンドの契約

## 概要

画面側(TypeScript)と、アプリの裏側(Rust)の境界になる Tauri コマンドの契約を定めます。
コマンドの名前・引数・戻り値・規則を表で決め、双方がこの表に合わせて作ります。
Rust 側は serde の `rename_all = "camelCase"` で、TS の型と名前を揃えます。
名前や形を変えるときは、先にこの仕様を直します。

## コマンド

| コマンド | 引数 | 戻り値 | 規則 |
|---|---|---|---|
| `list_all` | なし | `{ items, projects, contexts, settings }` | 完了とゴミ箱を含む全件を返す |
| `create_item` | `{ title, status?, projectId?, contextId?, date? }` | `Item` | 既定の status は `inbox`。title は前後の空白を除いて 1 文字以上。status が `calendar` なら date 必須。末尾に並ぶ |
| `update_item` | `{ id, patch }`(patch は title / notes / status / projectId / contextId / waitingFor / date) | `Item` | 状態遷移の規則で移せない遷移は拒否する(done からは `next` と `trash` だけ。trash の項目の status は変えられない)。`calendar` は date 必須。`waiting` に waitingFor は必須にしない(振り分けの手順で聞く)。`done` から `next` に戻すと `completed_at` を NULL にする。`waiting` から出ても `waitingFor` は消さない。`done` にすると `completed_at` を入れる。`trash` にすると `trashed_from` を入れる。status が変わったら移動先の末尾に並ぶ |
| `restore_item` | `{ id }` | `Item` | trash から `trashed_from` に戻す(無ければ inbox)。戻り先の末尾に並ぶ |
| `empty_trash` | なし | `number`(消した件数) | status が trash の項目と、status が trash のプロジェクトを消す。消したプロジェクトに属していた項目は `project_id` を NULL にする |
| `reorder_items` | `{ ids }` | なし | 渡された id の項目が今持っている `sort_order` の値を昇順に並べ、配列の順に割り当て直す。渡されていない項目は変えない |
| `create_project` / `update_project` | `{ title, status? }` / `{ id, patch }`(patch は title / status) | `Project` | 既定の status は `active`。title は前後の空白を除いて 1 文字以上。末尾に並ぶ。status が変わったら移動先の末尾に並ぶ。プロジェクトを `trash` にしても行動は消さない。プロジェクトの復元は `update_project` で status を戻す(専用のコマンドは無い) |
| `reorder_projects` | `{ ids }` | なし | `reorder_items` と同じ規則でプロジェクトの `sort_order` を割り当て直す |
| `create_context` / `rename_context` / `delete_context` | `{ name }` / `{ id, name }` / `{ id }` | `Context` / `Context` / なし | name は一意で、重複は拒否する。削除すると、その印が付いた項目の `context_id` を NULL にする |
| `set_setting` | `{ key, value }` | なし | |

## 関連

- [項目のモデル](../model/model-20261219-item.md)
- [プロジェクトのモデル](../model/model-20261219-project.md)
- [コンテキストのモデル](../model/model-20261219-context.md)
- [設定のモデル](../model/model-20261219-setting.md)
- [項目の状態遷移](../state/state-20261219-item-status.md)
- [プロジェクトの状態遷移](../state/state-20261219-project-status.md)
- [ローカルの保存に Rust と SQLite を使う判断](../../adr/20261219-local-sqlite-rust.md)
