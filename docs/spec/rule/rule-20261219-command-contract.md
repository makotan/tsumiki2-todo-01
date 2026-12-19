---
rule: 20261219-command-contract
title: Tauri コマンドの契約
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [command, tauri]
summary: 画面側(TS)と Rust 側のコマンドの名前・引数・戻り値・規則。キーは camelCase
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
| `create_item` | `{ title, status?, projectId?, contextId?, date? }` | `Item` | 既定の status は `inbox`。title は前後の空白を除いて 1 文字以上。末尾に並ぶ |
| `update_item` | `{ id, patch }`(patch は title / notes / status / projectId / contextId / waitingFor / date) | `Item` | `calendar` は date 必須。`done` にすると `completed_at` を入れる。`trash` にすると `trashed_from` を入れる。status が変わったら移動先の末尾に並ぶ |
| `restore_item` | `{ id }` | `Item` | trash から `trashed_from` に戻す(無ければ inbox) |
| `empty_trash` | なし | `number`(消した件数) | |
| `reorder_items` | `{ ids }` | なし | 配列の順に `sort_order` を 0 から振る |
| `create_project` / `update_project` / `reorder_projects` | items と同様 | `Project`(`reorder_projects` はなし) | プロジェクトを `trash` にしても行動は消さない |
| `create_context` / `rename_context` / `delete_context` | `{ name }` / `{ id, name }` / `{ id }` | `Context` / `Context` / なし | 削除すると、その印が付いた項目の `context_id` を NULL にする |
| `set_setting` | `{ key, value }` | なし | |

## 関連

- [項目のモデル](../model/model-20261219-item.md)
- [プロジェクトのモデル](../model/model-20261219-project.md)
- [コンテキストのモデル](../model/model-20261219-context.md)
- [設定のモデル](../model/model-20261219-setting.md)
- [項目の状態遷移](../state/state-20261219-item-status.md)
- [ローカルの保存に Rust と SQLite を使う判断](../../adr/20261219-local-sqlite-rust.md)
