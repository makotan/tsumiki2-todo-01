# 計画: FF7 の操作感を持つ GTD todo アプリ(Tauri)

- ID: 20261219-ff7-gtd-todo
- モード: 通常
- 作成: 2026-12-19
- まとめのブランチ: `feat/20261219-ff7-gtd-todo`(worktree `.claude/worktrees/20261219-ff7-gtd-todo`)
- 進捗: このディレクトリの `progress.md` にだけ書く

## 1. 要望の原理原則

**何のための要望か**:自分の Mac で毎日使う個人用の todo アプリです。GTD のサイクル(集める→振り分ける→整理する→見直す→実行する)を、負担なく回せることが目的です。FF7 のメニュー操作の感触は、毎日触る道具を楽しくし、続けやすくするためのものです。

**要望が成り立つ条件**
- C1. 思いついたことを、どの画面からでも数秒で Inbox に入れられる(収集口は 1 つ)
- C2. Inbox を 1 件ずつ、GTD の判断の順に迷わず振り分けられる
- C3. 振り分けた先の一覧(NEXT / PROJECTS / WAITING / SOMEDAY / CALENDAR)から、今やることを選べる。NEXT はコンテキストで絞れる
- C4. 週次レビューで、全部の一覧を漏れなく見直せる
- C5. キーボードだけで全部操作でき、カーソル・効果音・青いウィンドウで FF7 のメニューの感触がある
- C6. データは再起動しても残り、手元だけで完結する
- C7. 一覧の並び順を、ドラッグとキーボードの両方で変えられる

## 2. 最終要望(2026-12-19 ユーザ OK)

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

入れない:同期、通知、繰り返しタスク、資料置き場、OS 全体のショートカット。

## 3. 設計

### 3.1 構成(最小)

```
mise.toml                 rust 1.97.0 / bun 1.4.0 / node 24.20.0 を固定。tasks: test, lint, dev, build
package.json              Vite + React 19 + TypeScript + Vitest
src/
  domain/                 画面に依存しない純粋な TS(振り分けの判断木、一覧の絞り込み、EXP、ATB、並べ替え、レビューの段階、キー操作)
  api/                    Tauri コマンドの型付きの呼び出し口(1 ファイル)
  ui/                     画面と部品(materia-ui を組み合わせる)
src-tauri/
  src/db.rs               SQLite の接続とマイグレーション
  src/repo.rs             items / projects / contexts / settings の読み書きと規則
  src/commands.rs         #[tauri::command] の薄い層
```

| 決定 | 選んだもの | 理由 |
|---|---|---|
| 保存 | Rust 側で rusqlite + `#[tauri::command]` | 状態遷移の規則(日付指定には日付が要る、ゴミ箱から戻す)を 1 か所で守れ、`cargo test` でメモリ上の DB を使って試せる。JS に SQL を開かずに済み、capabilities の設定も要らない |
| 一覧の取得 | 全件(完了・ゴミ箱を含む)を 1 回で取り、絞り込みは TS 側 | 個人用でデータは数千件以内。コマンドの数が減り、絞り込みを純粋関数でテストできる |
| EXP | 保存せず、完了した項目の数から計算する(1 件 10 EXP、`completed_at` があるもの) | 状態を増やさずに済む。ゴミ箱に移しても `completed_at` は残すので EXP は減らない |
| 並び順 | 整数の `sort_order`。並べ替えは「新しい並びの id の配列」を渡して振り直す | 最小の仕組みで足りる |
| ドラッグ | `@dnd-kit/core` + `@dnd-kit/sortable`(追加の依存) | materia-ui に並べ替えの部品が無い。WKWebView の HTML5 ドラッグは挙動が不安定なので、ポインタイベントで動く dnd-kit を使う |
| キー入れ替え | 自前(domain の `swap` + 画面の状態) | FF7 の「入れ替え」の手順(選ぶ→移動先を選ぶ)は dnd-kit のキーボード操作と手順が違うため |
| 日本語フォント | システムのフォント(ヒラギノ)にフォールバック。フォントファイルは同梱しない | ライセンスの問題が起きない |
| 効果音 | materia-ui の `SoundProvider`。オン/オフを settings に保存 | 要望 10・13 |
| テスト | Vitest + React Testing Library + jsdom、`@tauri-apps/api/mocks` の `mockIPC`、`cargo test` | Vite の設定を共有でき、Tauri 公式のモックが使える |

### 3.2 データ(仕様 model で正式に定める)

- `items`: id(TEXT, UUID), title, notes, status, project_id(NULL 可), context_id(NULL 可), waiting_for(NULL 可), date(`YYYY-MM-DD`, NULL 可), sort_order, created_at, completed_at(NULL 可), trashed_from(ゴミ箱に入る前の status, NULL 可)
- `status`: `inbox` / `next` / `waiting` / `someday` / `calendar` / `done` / `trash`
- `projects`: id, title, status(`active` / `someday` / `done` / `trash`), sort_order, created_at
- `contexts`: id, name(一意)。初期値 `@PC` `@自宅` `@外出` `@電話`(初回から絞り込みを試せるようにするため。CONFIG で消せる)
- `settings`: key, value(`sound_enabled` = `true`/`false`、`last_review_at` = ISO 日時)

### 3.3 コマンドの契約(T3 と T4/T5 の境界。名前と形を変えるときは計画を直してから)

| コマンド | 引数 | 戻り値 | 規則 |
|---|---|---|---|
| `list_all` | なし | `{ items, projects, contexts, settings }` | |
| `create_item` | `{ title, status?, projectId?, contextId?, date? }` | `Item` | 既定は `inbox`。title は前後の空白を除いて 1 文字以上。末尾に並ぶ |
| `update_item` | `{ id, patch }`(title/notes/status/projectId/contextId/waitingFor/date) | `Item` | `calendar` は date 必須。`done` にすると completed_at を入れる。`trash` にすると trashed_from を入れる。status が変わったら移動先の末尾に並ぶ |
| `restore_item` | `{ id }` | `Item` | trash から trashed_from に戻す(無ければ inbox) |
| `empty_trash` | なし | `number`(消した件数) | |
| `reorder_items` | `{ ids }` | なし | 3.5 の D9 のとおり、渡された項目の sort_order を配列の順に割り当て直す |
| `create_project` / `update_project` / `reorder_projects` | items と同様 | `Project` | プロジェクトを `trash` にしても行動は消さない |
| `create_context` / `rename_context` / `delete_context` | `{ name }` / `{ id, name }` / `{ id }` | `Context` / なし | 削除すると、その印が付いた項目の context_id を NULL にする |
| `set_setting` | `{ key, value }` | なし | |

Rust 側は serde の `rename_all = "camelCase"` で、TS の型と名前を揃える。

### 3.4 画面(仕様 screen で正式に定める)

- **メイン**:右にコマンドの一覧(INBOX / NEXT / PROJECTS / WAITING / SOMEDAY / CALENDAR / REVIEW / DONE / TRASH / CONFIG)。左に選んだ一覧のウィンドウ。下に情報の帯(EXP の累計、最後のレビュー日、NEXT の絞り込み中のコンテキスト)
- **収集**:`C` キー(入力欄の外にいるとき)か `⌘N` で、一行入力の窓が開く。Enter で Inbox に入れ、窓は開いたまま次を入力できる。Esc で閉じる
- **振り分けの手順**:INBOX で `P`(Process)か、メニューから開始する。Inbox の先頭から 1 件ずつ質問の窓を出す(Yes/No をカーソルで選ぶ)。行き先ごとに必要な入力(相手の名前、日付、プロジェクト名と最初の行動)を聞く
- **項目の詳細**:一覧で Enter を押すと編集の窓が開く(題、メモ、状態、プロジェクト、コンテキスト、日付、相手)。`Space` で完了にする。`Backspace` でゴミ箱に移す
- **入れ替え**:一覧で `S` を押すと選択中の項目を掴む(手のカーソルが 2 つ出る)。↑↓ で移動先を選び、Enter で入れ替える。Esc で取りやめる。マウスではドラッグで並べ替える
- **PROJECTS**:プロジェクトの一覧。次の行動が 0 件のプロジェクトには「NO NEXT ACTION」の印を付ける。Enter で中の行動の一覧に入る
- **REVIEW**:3 段階を順に案内する窓(各段階で対象の一覧を見せ、→で次へ)。最後に「COMPLETE」で last_review_at を保存する
- **CONFIG**:音のオン/オフ、コンテキストの追加・名前の変更・削除
- **ATB**:date があり今日から 7 日以内の項目に ATB ゲージを出す(7 日前 0% → 当日 100%、過ぎたら満タンで赤)

キー操作の共通の規則:↑↓←→ で移動、Enter で決定、Esc で一つ戻る。どの画面も、マウスのクリックでも同じことができる。

### 3.5 細部の決定(2026-12-19、T2 の指摘を受けてメインが決定。3.3 より優先)

| # | 項目 | 決定 | 理由 |
|---|---|---|---|
| D1 | 振り分けで「行動が要らない」とき | 「取っておくか」を続けて聞き、Yes なら SOMEDAY、No なら TRASH | 資料置き場が無いので、行き先は 2 つで足りる |
| D2 | `sound_enabled` が無いとき | `true`(鳴らす) | 要望 10 の FF7 の感触を初回から出す |
| D3 | 状態の遷移 | 進行中の 5 状態(inbox / next / waiting / someday / calendar)の間は自由に移せる。done からは next(完了の取り消し)と trash へ。trash からは restore だけ | 押し間違えた完了を戻せるようにする |
| D4 | 完了の取り消し | done → next で completed_at を NULL に戻す(EXP も減る) | 誤操作で EXP が増えたままにならないようにする。ゴミ箱に移すときは completed_at を残す |
| D5 | waiting から出るときの waiting_for | 値を残す(消さない) | 何もしないのが最小。戻したときに再入力が要らない |
| D6 | waiting_for の必須 | コマンドでは必須にしない。振り分けの手順で聞く | 規則を増やさない |
| D7 | ATB の対象 | done / trash 以外で date がある項目。7 日前 0% から当日 100% まで日ごとに等間隔 | 計画 3.4 の具体化 |
| D8 | NEXT とプロジェクト | NEXT にはプロジェクトの行動(status = next)も含む。「次の行動が無いプロジェクト」は active で status = next の項目が 0 件のもの | GTD の次の行動の一覧は 1 つにまとめるのが原則 |
| D9 | `reorder_items` / `reorder_projects` | 渡された id の項目が今持っている sort_order の値を昇順に並べ、配列の順に割り当て直す。渡されていない項目は変えない | 絞り込んだ一覧やプロジェクト内で並べ替えても、他の一覧の順序が崩れない |
| D10 | `empty_trash` | trash の項目と trash のプロジェクトを消す。消したプロジェクトに属していた項目は project_id を NULL にする | ゴミ箱を空にしたらプロジェクトも消えるのが自然 |
| D11 | プロジェクトの復元 | `update_project` で status を戻す。専用のコマンドは作らない | コマンドを増やさない |
| D12 | `reorder_projects` の戻り値 | なし | `reorder_items` と揃える |
| D13 | DONE と TRASH の並び | DONE は completed_at の新しい順、TRASH は sort_order 順(入れた順)。どちらも並べ替えの対象外 | 要望 15 の対象外。完了の履歴は新しい順が見やすい |
| D14 | Esc | 手順(振り分け・REVIEW)の途中で Esc を押すと、1 つ前の質問・段階に戻る。最初の質問・段階で押すと手順を閉じる。閉じるまでに決めた振り分けは保存済み | 「Esc で一つ戻る」の具体化 |

### 3.6 細部の決定 その 2(2026-12-19、Fable の承認で挙がった未決の点をメインが決定)

| # | 項目 | 決定 | 理由 |
|---|---|---|---|
| D15 | `list_all` の settings とエラー | settings は key → value の対応(JSON のオブジェクト)。コマンドの拒否は、理由を表す日本語の文字列で返す | 画面は key で引くだけ。エラーはそのまま画面に出せる |
| D16 | `empty_trash` の件数 | 消した項目の数だけを返す(プロジェクトは数えない) | 画面の表示に使うのは項目の数だけ |
| D17 | ゴミ箱を空にしたときの EXP | `empty_trash` で消す項目のうち completed_at のあるものの数 × 10 を、setting `exp_archived`(整数の文字列、無ければ 0)に足してから消す。EXP の累計 = 10 × completed_at のある項目数 + exp_archived | 片付けで EXP が減ると、貯める楽しみ(要望 11)が損なわれる。保存する値は 1 つで済む |
| D18 | プロジェクトの中の行動の一覧 | done と trash を除き、sort_order 順 | T4 の実装どおり |
| D19 | 行の操作の窓(FF7 のアイテム画面の「つかう/いれかえ」に倣う) | 項目の一覧の行で Enter → 項目の詳細の窓。TRASH の行で Enter → 小さな命令の窓 [RESTORE / EMPTY ALL / CANCEL]。EMPTY ALL は確認の窓を出す。PROJECTS の行で Enter → [OPEN / RENAME / SOMEDAY・ACTIVE / DONE / TRASH / CANCEL]。PROJECTS には active を先に、someday を後に薄く出す。done のプロジェクトは DONE の下段に、trash のプロジェクトは TRASH の下段に出し、Enter → [RESTORE / CANCEL](active に戻す) | 操作の入口を「Enter で命令の窓」の 1 つの型に揃えると、覚えることが減り FF7 の感触も出る |
| D20 | そのほかの画面の操作 | NEXT のコンテキストの絞り込みは ←/→ で ALL → 各コンテキストの順に切り替え、情報の帯に出す。INBOX の一覧の先頭に「▶ PROCESS INBOX」の行を置き、Enter かクリックで振り分けを始める(P と同じ)。マウスでは、情報の帯の「+ CAPTURE」で収集、行のチェックボックスで完了、詳細の窓の TRASH ボタンでゴミ箱に移す。CONFIG のコンテキストの一覧の末尾に「+ NEW」の行を置き、コンテキストの行で Enter → [RENAME / DELETE / CANCEL]。項目の詳細の窓は Tab / ⇧Tab で欄を移り、メモの欄の Enter は改行、⌘Enter か SAVE で保存、Esc は保存せずに閉じる | 計画 3.4 の「マウスでも同じことができる」「キーだけで全部」を具体化する |
| D21 | 振り分けのプロジェクトの行き先 | 新しいプロジェクトを作り、元の項目の題を最初の行動の題に変えて next にし、そのプロジェクトに属させる。プロジェクト名の初期値は元の項目の題 | Inbox に何も残らず、項目が重複しない(T4 の提案と承認のとおり) |

| D22 | T5d の承認で挙がった細部 | (a) PROJECTS の並べ替え(S・ドラッグ)は、同じ群(active / someday)の中だけで行う。(b) マウスでは、情報の帯のコンテキストの表示をクリックするたびに、←/→ と同じ順で切り替わる。(c) 行のチェックボックスは、Space が効く一覧(DONE と TRASH 以外)にだけ出す。(d) D21 のプロジェクト名の初期値は、画面の実装の既定値として扱う(仕様は引き直さない) | (a) 群をまたぐと状態が変わり、並べ替えではなくなる。(b) 要望 9 の「マウスでも操作できる」を満たす。(c) 完了できない一覧に完了の印を出さない。(d) 入力欄の初期値は振る舞いの規則ではなく、仕様を増やすほどではない |
| D23 | T6b で挙がった点 | (a) TRASH の下段のプロジェクトの行で Enter → [RESTORE / EMPTY ALL / CANCEL](項目の行と同じ。EMPTY ALL は確認の窓を出す)。(b) メニューにフォーカスがあるときに、左の窓(一覧・PROJECTS・CONFIG)の行をクリックしたら、フォーカスを左の窓に移す | (a) ゴミ箱にプロジェクトだけが残ると空にできない。(b) クリックの後のキーが、意図しないメニューに効いてしまう |

D17・D19・D20 で、承認済みの仕様に足りない点が出ます。仕様の引き直し(amended)は T5 と並行して T5d で行います。

## 4. 作業の分け方

ブランチ:まとめのブランチ `feat/20261219-ff7-gtd-todo` から、タスクごとに `task/20261219-<slug>` を切る。worktree は `.claude/worktrees/<slug>` に置く。各タスクは確認に通ったら、まとめのブランチにマージして worktree を消す。最後に、まとめのブランチの取り込み方をユーザが選ぶ。

| ID | 内容 | 担当(モデル) | 依存 | 並行 |
|---|---|---|---|---|
| T1 scaffold | 土台:mise.toml、Tauri v2 + React + Vite + bun、Vitest、materia-ui の導入、空の画面の表示 | sonnet | なし | T2 と並行 |
| T2 docs | 仕様(request / model / state / function / screen / rule)と ADR(技術の構成、保存の方式、並べ替え)。Fable が承認 | sonnet が書き、fable が承認 | なし | T1 と並行 |
| T3 backend | Rust:DB・マイグレーション・repo・コマンド(TDD) | opus | T1, T2 | T4 と並行 |
| T4 domain | TS の domain と api の型(TDD) | sonnet | T1, T2 | T3 と並行 |
| T5 ui-shell | メインの枠、メニュー移動、一覧、収集、項目の詳細、完了、ゴミ箱、ドラッグとキーの並べ替え、音、EXP、ATB(TDD) | opus | T3, T4 | |
| T6 ui-flows | 振り分けの手順、PROJECTS、REVIEW、CONFIG(TDD) | opus | T5 | |
| T7 verify | 全テスト・lint・`tauri build` に通し、アプリを起動して画面で確かめる | メイン + sonnet | T6 | |

T6 は T5 の画面の枠に乗るため、並行にすると同じファイルを書き換えやすくなります。そのため直列にします。

## 5. 確かめ方(各タスクの完了の条件)

**共通**
- テストを先に書き、失敗を確かめてから実装している(コミットの順か、報告に、失敗の出力を残す)
- `mise run test`(vitest + cargo test)と `mise run lint`(tsc --noEmit、cargo clippy -D warnings、cargo fmt --check)が通る。型と Rust の警告を安く拾うため。eslint は設定の手間に見合わないので入れない
- 計画に無い追加には理由が書いてある

**T1**
- `mise install` → `bun install` → `mise run test` が通る(見本のテストが 1 本ずつある)
- `cargo check`(src-tauri)が通る
- `src/main.tsx` が materia-ui の `styles.css` を読み、`Window` に「QUESTLOG」と出す。そのことをテストで確かめる
- `tauri.conf.json` の productName と identifier が `QUESTLOG` / `dev.local.questlog`

**T2**
- `docs/spec/{request,model,state,function,screen,rule}/` に新形式 ID で仕様があり、`docs/adr/` に ADR が 3 本ある
- `tools/docs/check.ts` が赤を出さない
- Fable の承認の記録が、このディレクトリの `approvals.md` にある
- request は `from: user`、それ以外は `from: ai`

**T3**
- 3.3 の全コマンドと規則に、`cargo test` のテストがある(メモリ上の SQLite を使う)
- アプリのデータは `app_data_dir()/questlog.db` に置く。初回起動でマイグレーションと初期のコンテキストが入る

**T4**
- 判断木:7 つの行き先それぞれに至る回答の並びのテスト
- 絞り込み(一覧ごと、コンテキスト、次の行動の無いプロジェクト)、EXP、ATB(0% / 途中 / 100% / 過ぎた)、swap と並べ替え、レビューの段階、キーの割り当て
- `src/api` が 3.3 の名前で `invoke` を呼ぶことを mockIPC で確かめる

**T5 / T6**
- 3.4 の各操作に、React Testing Library のテストがある(キーボードだけで通すテストを含む)。`invoke` は mockIPC
- 並べ替えは、キーの入れ替えと、ドラッグの終了時の処理(onDragEnd で `reorder_items` を呼ぶ)をテストする

**T7**
- `mise run build`(`tauri build --debug` でよい)が通る
- アプリを起動し、画面を撮って確かめる:メインの画面、収集、振り分け、REVIEW、音の設定。データが再起動後も残る
- 要望 1〜15 を 1 項目ずつ、満たしているかの表を `progress.md` に付ける

## 6. 定期的なチェックと差し戻し

- 各タスクの終わりに、メインが計画と突き合わせ、テストを自分で走らせる。足りなければ同じタスクに差し戻す
- 作業の進め方で問題が出たら、この計画の該当の節を詳しくしてから再開する
- 躓きは `docs/pitfalls/` に記録する

## 矛盾の確認

突き合わせた文書:ADR 0 本、仕様 0 本(リポジトリは空で、既存の ADR・仕様はありません)。食い違いはありません。
T2 で足す仕様と ADR は、T2 の中で consistency-check.md の手順を行い、結果を `approvals.md` に書きます。

## 気になる点

- materia-ui は v0.1.3 で、ベータ版のライブラリに依存しています。版を固定し(`0.1.3` ちょうど)、上げるときは試してから上げます
- WKWebView の効果音の自動再生の制限は、T7 の実機で確かめます(最初のキー入力の後に鳴れば要件どおり)

### 4.1 T6 の分け方(2026-12-19 追記)

T5 で画面の差し込み口(`src/ui/views/*View.tsx`、`src/ui/clarify/ClarifyDialog.tsx`)がファイルごとに分かれました。そのため T6 を 2 つに分けて並行にします。

- T6a flows:振り分けの手順(ClarifyDialog)と REVIEW(ReviewView)
- T6b manage:PROJECTS(ProjectsView、命令の窓、中の行動の一覧)、CONFIG(ConfigView)、DONE / TRASH の下段のプロジェクト(D19)

`MainScreen.tsx`・`store.tsx`・`keys.tsx` を書き換える必要が出たら、最小にとどめ、報告に書きます。マージでぶつかったときはメインが解消します。
