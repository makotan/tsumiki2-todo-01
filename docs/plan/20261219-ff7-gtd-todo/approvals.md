# 承認の記録

## T2 書き手の矛盾の確認

突き合わせた文書: ADR 3本(新規)、仕様 24本(新規。request 1 / model 4 / state 2 / function 8 / screen 7 / rule 2)、計画 `plan.md`(2 節・3.2・3.3・3.4)。既存の ADR・仕様はありません(リポジトリは空でした)。
書き手(sonnet)の自己確認です。承認する Fable は、これを信じずに突き合わせ直します。

| 相手 | 判定 | 中身 | 解消 |
|---|---|---|---|
| 計画 2 節 ↔ request-20261219-gtd-todo | 整合 | 要望 1〜15・対象外・C1〜C7 を原文のまま写した | |
| 計画 3.2 ↔ model 4 本 | 整合 | 列・型・status の値・contexts の初期値・settings の key が一致 | |
| 計画 3.3 ↔ rule-20261219-command-contract | 整合 | 表を写した。`reorder_projects` の戻り値は「なし」と明記した(計画の表は Project と読める書き方) | 計画の表の曖昧さとして報告 |
| 計画 3.4 ↔ screen 7 本・function・rule-20261219-keymap | 整合 | 画面・キー・ATB・レビューの内容が一致 | |
| function-clarify ↔ request 要望 4 | 整合 | 7 つの行き先がすべて出る。「行動が要るか」が No のときの SOMEDAY / TRASH の分け方は計画に無く、補った | 下記の補いを参照 |
| state-item-status ↔ model-item / command-contract | 整合 | calendar の日付必須・completed_at・trashed_from・末尾追加・復元の規則が一致 | |
| function-exp-atb ↔ model-item | 整合 | EXP は保存せず `completed_at` の件数から計算。ゴミ箱でも減らない | |
| ADR 3 本 ↔ 計画 3.1 の決定の表 ↔ 仕様 | 整合 | 保存・取得・並び順・ドラッグ・キー入れ替え・フォント・テストの決定が一致 | |
| 新しい文書どうし | 整合 | 各文書の概要と本文・表に食い違いなし。関連リンクの実在は check.ts で確認 | |

### 計画に無く、書き手が補った点(承認者・メインの確認を求める)

- 振り分け:「行動が要るか」が No のとき、取っておくなら SOMEDAY、取っておかないなら TRASH と分ける追加の質問を置いた
- 音の設定:`sound_enabled` が未保存の初回は `true`(鳴らす)として扱う
- 状態遷移:進行中の 5 状態の間は相互に移せる。done からは trash だけ、trash からは復元だけ出られる(計画は禁止を明示していない)
- ATB:対象は done・trash でない項目に限る。残りの日数は「今日と date の差」で数え、7 日前 0% から当日 100% まで日ごとに等間隔で増える
- NEXT の一覧は、プロジェクトにぶら下がる行動(status が next)を含む。次の行動が無いプロジェクトは「status が next の項目が 0 件の active なプロジェクト」と定義した
- DONE / TRASH の並びは `sort_order` 順とした(計画は指定なし)

### 計画 3.5「細部の決定」D1〜D14 の反映(2026-12-19)

メインの決定 D1〜D14(plan.md 3.5)を、仕様と ADR に反映しました。補った点の一覧は、すべて 3.5 の決定に置き換わりました。矛盾の確認は、3.5 を含めて新しい文書どうしと計画で再度行い、食い違いはありません。

| 決定 | 反映先 |
|---|---|
| D1 | function-clarify |
| D2 | function-sound-setting |
| D3 / D4 | state-item-status、function-exp-atb、rule-command-contract |
| D5 / D6 | state-item-status、model-item、rule-command-contract |
| D7 / D8 | function-exp-atb、function-engage-filter |
| D9 | function-reorder、rule-command-contract、model-item、ADR reorder-dnd-kit |
| D10 / D11 / D12 | function-trash-restore、state-project-status、rule-command-contract |
| D13 | function-engage-filter、screen-main |
| D14 | function-clarify、screen-clarify、screen-review |

## T2 承認(Fable, 2026-12-19)

承認する Fable が、書き手の確認を信じずに、27 本を計画と突き合わせ直した記録です。
`tools/docs/index.ts` で索引を作り、`tools/docs/check.ts` は ADR 3 本・仕様 24 本とも赤なしでした(直しの前後とも)。

### 矛盾の確認

突き合わせた文書: ADR 3 本、仕様 24 本(request 1 / model 4 / state 2 / function 8 / screen 7 / rule 2)、計画 `plan.md` の 2 節・3.1〜3.5(D1〜D14 は 3.3 より優先)。前からある ADR・仕様はありません。

| 相手 | 判定 | 中身 | 解消 |
|---|---|---|---|
| 計画 2 節 ↔ request-20261219-gtd-todo(from: user) | 整合 | 要望 1〜15 と「入れない」5 つは原文のまま。C1〜C7 は計画 1 節の写し。「role は設けない」の 1 文は 2 節に無いが、要望 13「個人利用」からの帰結で、意味は変えていない | 変更なし |
| 要望 5(WAITING は相手の名前付き)↔ screen-main / function-engage-filter | 前提のずれ(抜け) | 一覧に相手の名前を出すことが、どの文書にも無かった | screen-main に足した |
| 要望 14(FF7 の名前・画像・音楽を使わない、名前は QUESTLOG)↔ function / screen / rule / ADR | 前提のずれ(抜け) | request のほかに受ける文書が無かった | screen-main の概要に足した |
| D3(状態の遷移)↔ rule-command-contract | 前提のずれ(抜け) | state は「裏側が規則を守る」と書くが、契約の `update_item` に、移せない遷移を拒否する規則が無かった | 契約に足した |
| D3 ↔ screen-item-detail | 矛盾 | 詳細の窓は 7 つの状態をどれでも選べる書き方で、done や trash から移せない状態も選べた | 「移せる状態だけを出す。trash の項目の状態は変えない」を足した |
| D3・D13・要望 15 ↔ rule-keymap | 矛盾 | `Space` / `Backspace` / `S` の条件が「一覧で」だけで、DONE・TRASH・CALENDAR でも効く書き方だった | 条件を、効く一覧に絞った。D14 の Esc も足した |
| 計画 3.4(振り分けで聞く入力は 3 つ)↔ function-clarify ↔ screen-clarify | 矛盾 | function は「次の行動」でコンテキストを任意で聞く書き方、screen には入力欄が無かった | function を「聞かない。詳細の画面で付ける」に直した |
| function-clarify(プロジェクトの行き先)の中 | 前提のずれ | 「最初の行動を next で入れる」と「元の項目は最初の行動になる」が、項目を増やすのかどうか 2 通りに読めた | 「元の項目を最初の行動に変える」と 1 通りに直した(書き手の決定のまま。メインの確認を求める) |
| function-exp-atb の中 / screen-main | 前提のずれ | 「今日から 7 日以内の項目に出す」と「過ぎたら満タンで赤」が食い違って読めた | 「7 日以内か、過ぎている項目」に直した |
| state-item-status(復元も末尾に並ぶ)・model-item(calendar は date を持つ)↔ rule-command-contract | 前提のずれ(抜け) | 契約の `restore_item` に末尾への追加が無く、`create_item` に calendar の date 必須が無かった | 契約に足した |
| 計画 3.3(`create_project` / `update_project` は「items と同様」)↔ rule-command-contract ↔ model-project / state-project-status | 前提のずれ | 引数の形が契約から読めなかった | model と state から `{ title, status? }` / `{ id, patch }`(title / status)と書き下した |
| model-context(name は一意)↔ rule-command-contract | 前提のずれ(抜け) | 重複のときの扱いが契約に無かった | 「重複は拒否する」を足した |
| 計画 3.4(共通のキー)↔ screen-main | 前提のずれ(抜け) | コマンドの一覧と左の一覧の行き来が書かれていなかった | 共通の規則(Enter で入る、Esc で戻る)を当てて足した |
| D1 ↔ function-clarify | 整合 | | |
| D2 ↔ function-sound-setting | 整合 | | |
| D3〜D6 ↔ state-item-status / model-item | 整合 | | |
| D7・D8 ↔ function-exp-atb / function-engage-filter / model-project / state-project-status | 整合 | | |
| D9・D12 ↔ function-reorder / rule-command-contract / ADR reorder-dnd-kit | 整合 | | |
| D10・D11 ↔ function-trash-restore / state-project-status / rule-command-contract | 整合 | | |
| D13 ↔ function-engage-filter / screen-main | 整合 | | |
| D14 ↔ function-clarify / screen-clarify / screen-review | 整合 | | |
| 計画 3.1 ↔ ADR 3 本 | 整合 | 保存、取得、EXP、並び順、ドラッグ、キー入れ替え、フォント、効果音、テスト、道具の版が一致 | |
| 計画 3.2 ↔ model 4 本 | 整合 | 列、状態の値、初期のコンテキスト、設定の key が一致 | |
| 要望 3・8・10・11・12・13・15 ↔ function / screen / ADR | 整合 | | |

### 直した点

- 内容: 上の表の「解消」に書いた 12 件(screen-main、screen-item-detail、function-clarify、function-exp-atb、rule-keymap、rule-command-contract)
- 書き方: function-engage-filter の概要に理由を足した。ADR 3 本の Context の「〜したい」「無い」を、です・ます調に直した。「行う」を「する」に開いた(ADR 2 本、state-project-status、function-engage-filter)

### 判定

| 文書 | 判定 |
|---|---|
| request-20261219-gtd-todo(from: user) | 計画 2 節を忠実に写していることを確認。変更なし |
| model-20261219-item / project / context / setting | 承認 |
| state-20261219-item-status / project-status | 承認 |
| function-20261219-capture / clarify / engage-filter / exp-atb / reorder / sound-setting / trash-restore / weekly-review | 承認(clarify・engage-filter・exp-atb は直してから) |
| screen-20261219-main / capture / clarify / item-detail / projects / review / config | 承認(main・item-detail は直してから) |
| rule-20261219-command-contract / keymap | 承認(どちらも直してから) |
| ADR 20261219-app-stack / local-sqlite-rust / reorder-dnd-kit | 承認(文体を直してから) |

差し戻しはありません。文書どうしの未解消の食い違いは残っていません。

### メインの判断が要る(計画が決めていないので、仕様には書いていない)

1. `list_all` の `settings` の形(key と value の配列か、key から value への対応か)と、コマンドが拒否するときのエラーの形。T3 と T4 を並行で作る境界なので、始める前に決めるのがよいです
2. `empty_trash` の戻り値の「消した件数」に、プロジェクトを数えるか
3. ゴミ箱を空にすると、完了してからゴミ箱に移した項目も消えるので、EXP の累計が減ります。これを認めるか(認めるなら function-exp-atb に 1 文を足す)
4. プロジェクトの中の行動の一覧の条件(done・trash の項目を出すか)と並び。function-engage-filter に行がありません
5. 画面の操作が決まっていないもの
   - TRASH での復元と「ゴミ箱を空にする」の操作
   - プロジェクトを done / someday / trash にする操作、trash のプロジェクトを出す一覧、プロジェクトを復元する操作
   - NEXT でコンテキストを選ぶ操作、CONFIG でコンテキストを足す操作
   - 「メニューから振り分けを始める」の入口と、`C` / `P` / `Space` / `Backspace` に当たるマウスの操作
   - 項目の詳細の窓での欄の移動と、メモの欄での Enter の扱い
6. 振り分けの「プロジェクト」の行き先は、書き手の決定(元の項目を最初の行動に変える)のまま承認しました。別の扱いにするなら引き直します

### ユーザの判断が要る

ありません。

## T5d 書き手の矛盾の確認

突き合わせた文書: 仕様 17 本(引き直す 10 本と新しい 7 本。topic: setting, EXP, trash, command, keymap, list, project, menu, mouse, edit)、ADR 1 本(ローカル保存)。`from: user` の要望(request)は変えていない。

| 相手 | 判定 | 中身 | 解消 |
|---|---|---|---|
| function-exp-atb | 矛盾 | 「EXP は保存せず、いつも計算する」と、決定 D17 の `exp_archived` を足す式が両立しない | function-exp-archived で式を引き直した |
| function-trash-restore | 前提のずれ | 「消した件数」にプロジェクトを数えるかが未決(D16) | function-exp-archived と command-contract-v2 で項目の数だけと定めた |
| rule-command-contract | 前提のずれ | `settings` の形、拒否の形、`empty_trash` の EXP 保存が未決(D15〜D17) | command-contract-v2 で追加した |
| model-setting | 前提のずれ | key が 2 つだけで `exp_archived` が無い | setting-exp-archived で足した |
| function-engage-filter | 矛盾 | PROJECTS は active だけ、という定めが D19(someday を後に、done/trash は下段)と食い違う | engage-filter-projects で引き直した。行動の一覧の条件(D18)も足した |
| screen-main / screen-projects | 前提のずれ | 行の操作の入口が未決(D19) | row-commands で命令の窓を定めた |
| screen-main / screen-config / screen-item-detail | 矛盾 | 詳細の窓は Enter で保存だが、D20 ではメモの Enter は改行 | mouse-and-fields で、メモだけ改行・⌘Enter か SAVE で保存、他の欄は Enter 保存のままと定めた |
| rule-keymap | 前提のずれ | NEXT での ←/→ の使い方と ⌘Enter が未決(D20) | keymap-v2 で追加した |
| function-clarify(D21) | 整合 | 元の項目を最初の行動に変えて所属させる、と既に同じ。名前の初期値は元の題で、承認済みの文書と食い違わない | 引き直さない |
| state-project-status ほか | 整合 | 食い違いなし | なし |

check.ts は、引き直す側の `supersedes` に引き直される文書の ID が入っていないと双方向の検査に通らない。そのため、新しい文書の `supersedes` には引き直す対象を入れている(`status` は引き直された側が amended)。

## T5d 承認(Fable, 2026-12-19)

書き手の確認は使わず、計画 2 節・3.1〜3.6 を正として、有効な文書の全部と突き合わせ直しました。
突き合わせた文書: 仕様 31 本(新しい 7 本、引き直された 10 本、そのほかの 14 本)、ADR 3 本。
`tools/docs/index.ts` で索引を作り直し、`tools/docs/check.ts` は ADR 4 本・仕様 31 本・躓き 1 本とも問題なしです。

### 形式の確認

- 引き直された 10 本の差分は、`status: accepted → amended` と `amended_by` の 2 行だけです。本文は 1 字も変わっていません(`git diff 1282fc0~1 1282fc0` で確認)
- 新しい文書の `supersedes` に引き直す相手の ID を入れる書き方は、道具が求める形です。`skills/ADR/adr/doc-check.ts` は、`amended_by` に挙げた相手の `supersedes` に自分が無いと誤りにします。受け入れます
- 新しい 7 本はすべて `from: ai` で、引き直す相手もすべて `from: ai` です。`from: user` の request は変えていません

### 矛盾の確認

| 相手 | 判定 | 中身 | 解消 |
|---|---|---|---|
| ADR local-sqlite-rust ↔ function-exp-archived / model-setting-exp-archived / command-contract-v2(D17) | 矛盾 | ADR の Decision は「EXP は保存せず、完了の件数から計算します」。D17 は消える分を `exp_archived` に保存する。書き手は ADR を突き合わせたと書いたが、この食い違いを挙げていなかった | 相手は `from: ai`。ADR `20261219-exp-archived-setting` を足し、EXP の 1 行だけを引き直した(元の ADR は front matter だけ amended に変更) |
| command-contract-v2 の経緯 ↔ 計画 4 節 | 前提のずれ | 「画面側(T3)と Rust 側(T4)」と、タスクの番号が逆だった(T3 が Rust、T4 が TS) | タスクの番号を外し、「Rust 側と画面側を並行で作るときの境界」と書き直した |
| row-commands の summary ↔ 本文 | 前提のずれ | summary は CONFIG の行の命令も定めると書くが、本文は mouse-and-fields に任せている。「行で Enter → 命令の窓」も、項目の行(詳細の窓)と合わない | summary を本文に合わせた |
| row-commands ↔ screen-main / screen-projects | 前提のずれ | 経緯は「入口を決めていなかった」とだけ書くが、実際は TRASH の行の Enter(詳細の窓 → 命令の窓)と PROJECTS の Enter(中に入る → 命令の窓の OPEN)を変えている | 変わる 2 点を経緯に書いた |
| row-commands ↔ D19 | 前提のずれ(抜け) | 詳細の窓を開く行の一覧に、プロジェクトの中の行動が無かった | 足した |
| mouse-and-fields ↔ screen-config | 前提のずれ | CONFIG の「Enter(コンテキストで)名前を変更する」を命令の窓に変えるのに、経緯に書かれていなかった | 経緯に書いた |
| mouse-and-fields の概要 ↔ 本文 | 前提のずれ | 概要は「キーの割り当ては別の文書で定める」と書くが、本文は詳細の窓の Tab / Enter / ⌘Enter を定めている | 概要を「部品とその操作が対象。割り当ての一覧は規則の側」に直した |
| keymap-v2 の概要 ↔ 表 | 前提のずれ | 「3 つの割り当て」と書くが、表は 5 行ある | 数を外した |
| D15 ↔ command-contract-v2 | 整合 | key → value の対応、拒否は日本語の文字列。「保存されていない key は含めない」は、D2・D17 の「無ければ既定値」と同じ前提 | |
| D16・D17 ↔ function-exp-archived / command-contract-v2 / model-setting-exp-archived ↔ function-exp-atb / function-trash-restore / state-item-status / state-project-status | 整合 | 式、件数、足してから消す順が一致。完了の取り消しで減る規則(D4)、プロジェクトの `project_id` を NULL にする規則(D10)は元のまま。「1 つのトランザクションでする」は D17 に無いが、「足してから消す」を守るための条件で、決定を変えない | |
| D18・D19 ↔ function-engage-filter-projects ↔ function-engage-filter / model-project / state-project-status / function-reorder / function-weekly-review | 整合 | 行動の一覧の条件、PROJECTS の並び、下段の置き場所が一致。NO NEXT ACTION は active だけ(D8)のまま | |
| D19 ↔ row-commands ↔ screen-item-detail / function-trash-restore / rule-keymap / rule-command-contract | 整合 | 命令の並び、EMPTY ALL の確認、RESTORE は `restore_item` / `update_project`(D11)。「trash の項目は復元で戻す」(item-detail)とも合う | |
| D20 ↔ mouse-and-fields / keymap-v2 ↔ function-capture / function-clarify / screen-capture / screen-clarify / screen-review / function-sound-setting / model-context | 整合 | PROCESS INBOX の行は function-clarify の「メニューから始める」に当たる。+ CAPTURE は同じ収集の窓を開くので、収集口は 1 つのまま(C1)。REVIEW の ←/→ は別の窓の操作でぶつからない | |
| D21 ↔ function-clarify / screen-clarify | 整合 | 元の項目を最初の行動に変える点は一致。引き直しは要らない | |
| request-20261219-gtd-todo(from: user) | 整合 | 要望 5・6・7・9・11・15 と食い違わない | |
| ADR app-stack / reorder-dnd-kit | 整合 | | |

### 書き手の未決の点

| 点 | 判定 | 理由 |
|---|---|---|
| (a) 詳細の窓で、メモ以外の欄の Enter は保存して閉じる | 受け入れる | D20 が変えたのはメモの欄の Enter だけ。引き直していない所は元の文書(Enter で保存)が有効なので、書き手の読みが決まりどおり |
| (b) CONFIG のコンテキストの行に `Backspace` の削除を残す | 受け入れる | D20 は命令の窓を足しただけで、`Backspace` を外していない。項目の一覧も、`Backspace` と詳細の窓の TRASH ボタンの 2 つの入口を持つので、型も揃う |
| (c) DONE / TRASH の下段のプロジェクトは `sort_order` 順 | 受け入れる | プロジェクトは完了日時を持たず、並びに使える列は `sort_order` だけ。state-project-status の「状態が変わると移動先の末尾に並ぶ」により、入れた順になり、D13 の TRASH の並びとも揃う |

### 直した点

- 内容: 上の表の「解消」の 8 件(ADR 1 本の追加、command-contract-v2、row-commands 3 件、mouse-and-fields 2 件、keymap-v2)
- 書き方: keymap-v2 の「←/→ を使うと、行の移動には使われません」を、主語のはっきりした文に直した

### 判定

| 文書 | 判定 |
|---|---|
| function-20261219-exp-archived | 承認 |
| model-20261219-setting-exp-archived | 承認 |
| rule-20261219-command-contract-v2 | 承認(直してから) |
| function-20261219-engage-filter-projects | 承認 |
| screen-20261219-row-commands | 承認(直してから) |
| screen-20261219-mouse-and-fields | 承認(直してから) |
| rule-20261219-keymap-v2 | 承認(直してから) |
| 引き直された 10 本の front matter | 承認(本文は変更なし) |
| ADR 20261219-exp-archived-setting | 承認する Fable が、矛盾の解消のために自分で書いた。内容は D17 の写しだけ。書いた者と承認した者が同じなので、メインが見直すかを決める |

差し戻しはありません。文書どうしの未解消の食い違いは残っていません。

### メインの判断が要る(計画が決めていないので、仕様には書いていない)

1. ADR `20261219-exp-archived-setting` を、別の Fable に承認させ直すか
2. PROJECTS は active と someday の 2 つの組に分かれた。`S` / ドラッグの並べ替えを、組をまたいでできるか(同じ組の中だけにするのが自然)
3. NEXT のコンテキストの切り替えを、マウスでする入口(D20 は ←/→ だけを決めている)
4. 行のチェックボックスを出す一覧(`Space` が効く一覧と同じにするのが自然。DONE と TRASH には出さない)
5. D21 の「プロジェクト名の初期値は元の項目の題」は、計画にだけあり、仕様(function-clarify / screen-clarify)には無い。仕様に足すなら引き直しが要る

### ユーザの判断が要る

ありません。

## ADR 20261219-exp-archived-setting の独立承認(Fable, 2026-12-19)

T5d の承認で、承認する Fable が自分で書いて自分で承認した ADR を、別の Fable が突き合わせ直しました。
書いた人の確認は信じず、計画 3.6 の D16・D17 と、有効な ADR・仕様を自分で読み直しています。

### 判定

承認します(2 点を直してから)。未解消の食い違いは残っていません。ユーザの判断が要る点はありません。

### 確かめたこと

| 点 | 結果 |
|---|---|
| Decision が D17 と同じか | 同じ。式、`exp_archived`(整数の文字列、無ければ 0)、足してから消す順が一致。足した決定は無い |
| 概要の理由が D17 と同じか | 同じ(貯める楽しみが損なわれる、保存する値は 1 つ) |
| 元の ADR の本文 | `git log -p` で確認。79ddf0c の変更は front matter の 2 行(status と amended_by)だけ |
| 参照の双方向 | 新しい ADR の `supersedes` と、元の ADR の `amended_by` が対になっている。`check.ts` は ADR 4 本・仕様 31 本・躓き 1 本とも ok |
| 書き方 | 概要は 6 文で、結論・理由・対象が単独で読める。です・ます調。経緯は概要のあとにある。summary は 80 字以内で概要と合う |

### 矛盾の確認

突き合わせた文書: ADR 3 本、仕様 11 本(topic: storage, EXP, trash, setting, command, item)

| 相手 | 判定 | 中身 | 解消 |
|---|---|---|---|
| model-20261219-item(accepted、from: ai) | 矛盾 | 「EXP の導出」の節が「EXP は保存しません。件数から計算します」と定める。ADR と D17 は、消える分を `exp_archived` に保存する。ADR local-sqlite-rust と function-exp-atb の同じ文は引き直されたが、この文書だけ引き直されていなかった | 相手は `from: ai`。model-20261219-setting-exp-archived に引き直しの節を足し、`supersedes` に加えた。model-item は front matter だけ amended に変えた(本文は変更なし) |
| ADR の Context ↔ ADR local-sqlite-rust | 前提のずれ | 「状態を増やさないために、EXP は項目から計算していました」と書くが、元の ADR はこの理由を書いていない。D17 にも無い | 「元の ADR は、EXP を保存せず、完了の件数から計算すると決めていました」と、元の ADR にある事実だけに直した |
| ADR local-sqlite-rust(amended) | 整合 | 引き直すのは Decision の「EXP は保存せず」の 1 行だけ。SQLite・rusqlite・`list_all` の全件取得は変えない | |
| function-20261219-exp-archived | 整合 | 式と手順が一致。「1 つのトランザクションでする」は仕様の側だけにあるが、「足してから消す」を守る条件で、ADR とぶつからない | |
| model-20261219-setting-exp-archived ↔ model-20261219-setting | 整合 | `settings` 表の key、整数の文字列、無ければ 0 が一致 | |
| rule-20261219-command-contract-v2 ↔ rule-20261219-command-contract | 整合 | `empty_trash` の内部の処理が一致。戻り値(D16)は ADR の対象外 | |
| function-20261219-exp-atb(amended) | 整合 | 完了の取り消しで EXP が減る規則は、ADR の Consequences のとおり元のまま | |
| function-20261219-trash-restore(amended)/ state-20261219-item-status | 整合 | ゴミ箱に移すだけでは `completed_at` を残す。取り消しで減る。どちらも ADR と合う | |
| screen-20261219-main / screen-20261219-row-commands | 整合 | 情報の帯の「EXP の累計」と、EMPTY ALL が `empty_trash` を呼ぶ点は、式の中身に触れない | |
| request-20261219-gtd-todo(from: user) | 整合 | 要望 11「完了で EXP が貯まり累計を表示」を変えない | |
| ADR app-stack / reorder-dnd-kit | 整合 | | |

### 直した点

- ADR `20261219-exp-archived-setting`: Context の 1 行(上の表の 2 行目)
- 仕様 `model-20261219-setting-exp-archived`: 項目のモデルの「EXP の導出」を引き直す節・経緯・概要の 1 文・関連を足し、`supersedes` に `20261219-item` を加えた
- 仕様 `model-20261219-item`: front matter を `status: amended`、`amended_by: [20261219-setting-exp-archived]` にした

### メインの判断が要る

- `model-20261219-setting-exp-archived` に足した引き直しの節は、承認した Fable が自分で書きました。内容は D17 の式と、元の文書に残る点の確認だけです。見直すかはメインが決めます

## model 引き直し節の独立承認(Fable, 2026-12-19)

対象: コミット 9ef89a8 のうち、`model-20261219-setting-exp-archived` に足した「項目のモデルの『EXP の導出』の引き直し」の節と、`model-20261219-item` の front matter の変更です。
この節を書いた Fable とは別の Fable が、書いた人の確認を信じずに突き合わせ直しました。

判定: **承認**

| 観点 | 結果 |
|---|---|
| 内容が D17 だけか | 式「10 × `completed_at` を持つ項目の数 + `exp_archived`」は計画 3.6 の D17 と一致する。残りの 2 行は、元の文書に残る点の確認だけである。D17 に無い決定は足されていない |
| 元の文書の本文 | `model-20261219-item` の差分は `status: amended` と `amended_by` の 2 行だけで、本文は変わっていない |
| 参照の双方向 | 新しい側の `supersedes: [20261219-setting, 20261219-item]` と、項目のモデルの `amended_by: [20261219-setting-exp-archived]` が対になっている。`check.ts` は ADR 4 本・仕様 31 本・躓き 1 本とも ok |
| 引き直しの作法 | 両方とも `from: ai` なので、`amended` を使える |
| 書き方 | 概要は 6 文で、結論・理由・対象が単独で読める。です・ます調で、1 文に 1 つの内容である。経緯は概要のあとにある。summary は 80 字以内で、概要と食い違わない |

### 矛盾の確認

突き合わせた文書: ADR 2 本、仕様 5 本(topic: item, setting, EXP)

| 相手 | 判定 | 中身 | 解消 |
|---|---|---|---|
| model-20261219-item(amended) | 整合 | 概要の「この表には保存しません」と、ゴミ箱に移しても `completed_at` を残す点は、引き直しの節が「元の文書のまま」とする点と合う。食い違うのは「EXP の導出」の「EXP は保存しません」の 1 文だけで、節はその 1 文だけを読み替える | |
| function-20261219-exp-archived | 整合 | 式と、整数の文字列・無ければ 0 が一致 | |
| function-20261219-exp-atb(amended) | 整合 | 「EXP は保存せず」は function-exp-archived が引き直し済みで、同じ式になる | |
| model-20261219-setting | 整合 | key を足すだけで、列と既存の key を変えない | |
| rule-20261219-command-contract-v2 | 整合 | `empty_trash` の内部の処理と、画面側が書かない点が一致 | |
| ADR exp-archived-setting / local-sqlite-rust(amended) | 整合 | 式と保存の場所が一致 | |

食い違いは残っていません。ユーザの判断が要る点もありません。

## T6c 書き手の矛盾の確認

対象: 新しい仕様 `screen-20261219-trash-project-empty`(D23a)と、`screen-20261219-row-commands` の front matter の引き直し(`status: amended`、`amended_by` の追加)です。D23b は既存の仕様と整合する不具合の修正なので、仕様は足していません。

突き合わせた文書: 仕様 4 本(topic: trash, projects, menu)

| 相手 | 判定 | 中身 | 解消 |
|---|---|---|---|
| screen-20261219-row-commands(amended) | 引き直し | TRASH の下段のプロジェクトの行を [RESTORE / CANCEL] と定めている。新しい仕様はこの 1 行だけを [RESTORE / EMPTY ALL / CANCEL] に直す | `from: ai` どうしなので、新しい仕様の `supersedes` に入れ、front matter だけ `amended` にした |
| function-20261219-trash-restore | 整合 | 「ゴミ箱を空にすると、項目とゴミ箱のプロジェクトが消える」と一致する | |
| function-20261219-engage-filter-projects | 整合 | TRASH の下段の出し方は変わらない | |
| screen-20261219-main | 整合 | TRASH の行で命令の窓を出す点は行の操作の窓が先に引き直し済みで、変わらない | |

食い違いは残っていません。ユーザの判断が要る点もありません。

## T6c 承認(Fable, 2026-12-19)

対象: 新しい仕様 `screen-20261219-trash-project-empty`(D23a)と、`screen-20261219-row-commands` の front matter の引き直しです。

判定: **承認**

| 観点 | 結果 |
|---|---|
| 内容が D23a だけか | 命令の窓 [RESTORE / EMPTY ALL / CANCEL] と、EMPTY ALL が確認の窓を出す点は、計画 3.6 の D23 (a) と一致する。D23 に無い決定は足されていない。D23b(クリックでフォーカスを移す)は、キー操作の規則の「クリック = 選ぶ・決定する」に沿う不具合の修正で、仕様が要らないという扱いは妥当である |
| 元の文書の本文 | `screen-20261219-row-commands` の差分は `status: amended` と `amended_by` の 2 行だけで、本文は変わっていない |
| 参照の双方向 | 新しい側の `supersedes: [20261219-row-commands]` と、元の側の `amended_by: [20261219-trash-project-empty]` が対になっている。`check.ts` は ADR 4 本・仕様 32 本・躓き 8 本とも ok |
| 引き直しの作法 | 両方とも `from: ai` なので、`amended` を使える |
| 書き方 | 概要は 6 文で、結論・理由・対象(DONE の下段は変えない)が単独で読める。経緯は概要のあとにある。summary は 80 字以内で、概要と食い違わない |

承認にあたって直した文言は 1 か所です。概要の「`empty_trash` を呼びます。この命令は…」の「命令」は、命令の窓に並ぶ命令(EMPTY ALL)と紛れるので、「コマンド `empty_trash`」「このコマンドは、ゴミ箱の項目に加えて…」に直しました。中身は変えていません。

### 矛盾の確認

突き合わせた文書: ADR 1 本、仕様 11 本(topic: trash, projects, menu, keymap, command)

| 相手 | 判定 | 中身 | 解消 |
|---|---|---|---|
| screen-20261219-row-commands(amended) | 引き直し | 表の「TRASH の下段のプロジェクトの行 = [RESTORE / CANCEL]」の 1 行だけが食い違う。共通の動き(最後に CANCEL、EMPTY ALL は確認の窓)、EMPTY ALL と RESTORE(プロジェクト)の動きは、新しい仕様と一致する | 新しい仕様の `supersedes` と、元の側の `amended_by` で引き直し済み |
| function-20261219-trash-restore(amended) | 整合 | ゴミ箱を空にすると trash の項目とプロジェクトを消す。プロジェクトの復元は `update_project` でする | |
| function-20261219-exp-archived | 整合 | 戻り値は消した項目の数だけで、画面はこの数を表示に使う。プロジェクトだけのゴミ箱を空にすると 0 件と出るが、定めのとおりである。EXP の保存は Rust 側の処理で、入口が増えても変わらない | |
| rule-20261219-command-contract(amended)/ command-contract-v2 | 整合 | `empty_trash` は引数なしで、項目とプロジェクトを消し、項目の数を返す。`update_project` で status を戻す | |
| rule-20261219-keymap(amended)/ keymap-v2 | 整合 | Enter は命令の窓で決定、クリックは「選ぶ・決定する」。新しいキーは足していない | |
| screen-20261219-mouse-and-fields | 整合 | 命令の窓の型は行の操作の窓と同じで、TRASH の下段には触れていない | |
| screen-20261219-main(amended)/ screen-20261219-projects(amended) | 整合 | TRASH の行と PROJECTS の行の Enter は、行の操作の窓が引き直し済みで、今回は変わらない | |
| function-20261219-engage-filter-projects | 整合 | TRASH の下段に trash のプロジェクトを出す条件は変わらない | |
| state-20261219-project-status | 整合 | ゴミ箱を空にすると trash のプロジェクトは消え、属していた項目は残る | |
| request-20261219-gtd-todo(from: user) | 整合 | 「ゴミ箱(元に戻せる)」「キーボードだけで全部操作できる」に沿う。RESTORE は残り、空にする前に確認の窓が出る | |
| ADR exp-archived-setting | 整合 | `empty_trash` の中の手順は変わらない | |

食い違いは残っていません。ユーザの判断が要る点もありません。
