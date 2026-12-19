# Tauri コマンドの呼び方(フロント向け)

計画 `docs/plan/20261219-ff7-gtd-todo/plan.md` の 3.3 と 3.5(D1〜D17)を、実際の呼び方に直したものです。
形は `src-tauri/src/commands.rs` のテスト(`every_command_works_with_documented_payloads`)が、モックの実行環境で確かめています。

## 決まり

- 引数のあるコマンドは、**`input` という 1 つのオブジェクト**を受け取ります:`invoke("create_item", { input: { title: "x" } })`
- 引数の無いコマンド(`list_all`、`empty_trash`)は `invoke("list_all")` で呼びます
- フィールドの名前はすべて camelCase です。知らないフィールドを送るとエラーになります
- 失敗すると、`invoke` の Promise は**日本語のメッセージの文字列**で reject されます(D15)。例:`"題を入力してください"`、`"見つかりません: items <id>"`、`"その状態には移せません: done → inbox"`
- 戻り値が「なし」のコマンドは `null` で resolve します

## 型

```ts
type ItemStatus = "inbox" | "next" | "waiting" | "someday" | "calendar" | "done" | "trash";
type ProjectStatus = "active" | "someday" | "done" | "trash";

interface Item {
  id: string;               // UUID v4
  title: string;
  notes: string;            // 既定は ""
  status: ItemStatus;
  projectId: string | null;
  contextId: string | null;
  waitingFor: string | null;
  date: string | null;      // "YYYY-MM-DD"
  sortOrder: number;
  createdAt: string;        // RFC 3339(UTC、ミリ秒まで)
  completedAt: string | null;
  trashedFrom: ItemStatus | null;
}

interface Project { id: string; title: string; status: ProjectStatus; sortOrder: number; createdAt: string }
interface Context { id: string; name: string }

interface ListAll {
  items: Item[];            // sortOrder の昇順。done / trash も含む
  projects: Project[];      // sortOrder の昇順。trash も含む
  contexts: Context[];      // 作った順
  settings: Record<string, string>; // D15:key → value。無いキーは入らない
}
```

## コマンド

| コマンド | 呼び方 | 戻り値 |
|---|---|---|
| `list_all` | `invoke("list_all")` | `ListAll` |
| `create_item` | `invoke("create_item", { input: { title, status?, projectId?, contextId?, date? } })` | `Item` |
| `update_item` | `invoke("update_item", { input: { id, patch } })` | `Item` |
| `restore_item` | `invoke("restore_item", { input: { id } })` | `Item` |
| `empty_trash` | `invoke("empty_trash")` | `number`(消した項目の数。プロジェクトは数えない。D16) |
| `reorder_items` | `invoke("reorder_items", { input: { ids } })` | `null` |
| `create_project` | `invoke("create_project", { input: { title, status? } })` | `Project` |
| `update_project` | `invoke("update_project", { input: { id, patch: { title?, status? } } })` | `Project` |
| `reorder_projects` | `invoke("reorder_projects", { input: { ids } })` | `null` |
| `create_context` | `invoke("create_context", { input: { name } })` | `Context` |
| `rename_context` | `invoke("rename_context", { input: { id, name } })` | `Context` |
| `delete_context` | `invoke("delete_context", { input: { id } })` | `null` |
| `set_setting` | `invoke("set_setting", { input: { key, value } })` | `null` |

### `update_item` の `patch`

```ts
interface ItemPatch {
  title?: string;
  notes?: string;
  status?: ItemStatus;
  projectId?: string | null;   // キーを省く = 変えない、null = 消す
  contextId?: string | null;
  waitingFor?: string | null;
  date?: string | null;
}
```

## 規則(バックエンドが守るもの)

- **title**:前後の空白を除いて保存。空ならエラー(項目・プロジェクトとも)。コンテキストの name も同じで、さらに重複はエラー
- **date**:`YYYY-MM-DD` で実在する日付のみ
- **calendar**:結果の状態が calendar なら date が要る(パッチで渡すか、既に入っていること)。calendar の項目の date を null にするのもエラー
- **create_item**:status の既定は `inbox`。作れるのは進行中の 5 状態だけ(`done` / `trash` はエラー)。projectId / contextId は存在しないとエラー。waitingFor は作るときには渡せないので、`update_item` で入れる
- **遷移(D3)**:進行中の 5 状態の間は自由。`done` からは `next` と `trash` だけ。`trash` の項目は `update_item` で一切変えられない(戻すのは `restore_item`)
- **done**:done にすると completedAt に今の時刻が入る。done → next で completedAt は null に戻る(D4)。trash に移しても completedAt は残る
- **trash**:trash にすると trashedFrom に元の状態が入る。`restore_item` で trashedFrom に戻り(無ければ inbox)、trashedFrom は null になる
- **waitingFor**:waiting から出ても残る(D5)
- **並び順**:作ったとき、または status が変わったとき、全項目の中で末尾(最大の sortOrder + 1)に付く。同じ status を送っても動かない
- **reorder_items / reorder_projects(D9)**:渡した id が今持っている sortOrder の値を昇順に並べ直し、配列の順に割り当てる。渡していない行は変わらない。知らない id・重複した id はエラーで、何も変わらない
- **empty_trash(D10, D16, D17)**:trash の項目と trash のプロジェクトを消す。消えたプロジェクトに属していた残りの項目は projectId が null になる。消す項目のうち completedAt のあるものの数 × 10 を setting `exp_archived`(整数の文字列)に足す。足す数が 0 のときは `exp_archived` を書かない(無ければ 0 として扱う)
- **プロジェクト**:作れる status は `active`(既定)と `someday`。`update_project` ではどの状態にも移せる(trash から戻すのもこれ。D11)。status が変わると末尾に付く。trash にしても項目には触らない
- **delete_context**:その印が付いていた項目の contextId は null になる
- **set_setting**:書けるキーは `sound_enabled`(`"true"` / `"false"`)と `last_review_at`(RFC 3339 の日時)だけ。`exp_archived` を含む他のキーはエラー。`sound_enabled` が無いときは true として扱う(D2、フロント側)
