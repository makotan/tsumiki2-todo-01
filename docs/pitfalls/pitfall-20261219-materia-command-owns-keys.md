---
pitfall: 20261219-materia-command-owns-keys
title: materia-ui の Command は自分でキーを受け、カーソルを外から動かせない
status: active
superseded_by: []
supersedes: []
topic: [materia-ui, keyboard]
summary: 全体の keydown で動かす一覧は mako-list のクラスで自前で描く。Command は窓の中だけで使う
found: 2026-12-19
resolved_by: ""
---

# materia-ui の Command は自分でキーを受け、カーソルを外から動かせない

## 対処

- materia-ui の `Command`(`CommandList`)は `@ui-sdk` の `Listbox` で、DOM のフォーカスがある間、自分で ↑↓・Enter を受けます。materia-ui 0.1.3 の `CommandList` は `controller` や `virtualFocus` を下に渡さないので、カーソル(highlight)を外の状態から動かせません
- メイン画面は、キーを window の 1 つの keydown で受け、メニューと一覧の間のフォーカスを状態で持ちます(keymap、`src/ui/keys.tsx`)。ここで `Command` を使うと、同じ矢印キーを 2 か所で扱うことになります
- そのため、右のメニューと左の一覧は、materia-ui の CSS のクラス(`mako-list`、`mako-list-item`、`data-highlighted` で手のカーソル、`data-selected` で止まった手)で自前で描きます。見た目は `Command` と同じです
- 全体のキー操作が止まる窓の中(行の操作の窓 `src/ui/CommandWindow.tsx`)では、`Command` をそのまま使います
