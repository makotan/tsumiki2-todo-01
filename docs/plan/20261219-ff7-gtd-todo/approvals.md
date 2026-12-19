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
