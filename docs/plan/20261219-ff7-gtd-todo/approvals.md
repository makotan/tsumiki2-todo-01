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
