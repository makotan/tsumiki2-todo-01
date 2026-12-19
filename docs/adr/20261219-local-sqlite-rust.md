---
adr: 20261219-local-sqlite-rust
title: ローカルの保存に Rust と SQLite を使う
status: amended
superseded_by: []
amended_by: [20261219-exp-archived-setting]
supersedes: []
topic: [storage]
summary: Rust 側の rusqlite と tauri コマンドで保存し、一覧は全件を 1 回取って TS で絞り込む
from: ai
---
# ADR-20261219-local-sqlite-rust: ローカルの保存に Rust と SQLite を使う

## 概要

データは端末内の SQLite に、Rust 側の rusqlite と Tauri コマンドで保存します。
状態遷移の規則(日付指定には日付が要る、ゴミ箱から戻すなど)を Rust の 1 か所で守るためです。
一覧は、完了とゴミ箱を含む全件を 1 回で取得し、絞り込みは TypeScript の純粋関数でします。
同期とアカウントは対象外です。

## Status

Accepted (2026-12-19)

## Context

- データは再起動しても残り、手元だけで完結させます
- 個人用で、データは数千件以内です
- 状態遷移の規則を、画面に散らさずに守る必要があります
- Rust 側の規則を、`cargo test` で試せるようにします

## Decision

- 保存は SQLite とし、ファイルはアプリのデータの場所の `questlog.db` に置きます
- 読み書きは Rust 側の rusqlite と `#[tauri::command]` でします
- 初回の起動で、マイグレーションと初期のコンテキストを入れます
- 一覧の取得は `list_all` で全件を 1 回取り、絞り込みは TypeScript 側でします
- EXP は保存せず、完了の件数から計算します

### 検討した代替

| 案 | 採らなかった理由 |
|---|---|
| `tauri-plugin-sql` | JS 側から SQL を扱うので、規則が画面に散る。capabilities の設定も要る |
| `tauri-plugin-store` | キーと値の保存なので、並べ替えや絞り込みの規則を守りにくい |
| 絞り込みを SQL でする | コマンドの数が増える。TS の純粋関数のほうが単体で試しやすい |

## Consequences

- 規則を `cargo test` で、メモリ上の SQLite を使って試せます
- JS 側に SQL を開かないので、capabilities の設定が要りません
- 起動のたびに全件を読むので、データが数万件を超えたら見直します

## 関連

- [Tauri コマンドの契約](../spec/rule/rule-20261219-command-contract.md)
- [項目の状態遷移](../spec/state/state-20261219-item-status.md)
- [アプリの技術構成](20261219-app-stack.md)
