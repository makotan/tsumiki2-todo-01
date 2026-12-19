# 進捗: 20261219-ff7-gtd-todo

- 2026-12-19 最終要望 OK(並べ替えを追加)。設計と計画 OK。実施を開始
- 2026-12-19 T1 scaffold 完了。メインで test/lint を再実行して通過を確認、マージ済み
- 2026-12-19 T2 の指摘 14 件を計画 3.5(D1-D14)で決定。T2 に反映を依頼。T3/T4 を計画 3.3/3.5 を正として先行開始
- 2026-12-19 T2 承認(Fable、27 本承認)・マージ済み。未決 6 件を 3.6(D15-D21)で決定。T4 は検証済み、T3 待ちでマージ保留
- 2026-12-19 T5d(仕様の引き直し 7 本)を Fable が承認。ADR の追加分は独立した承認を依頼中。D22 を決定。躓き 1 件を記録
- 2026-12-19 T3(cargo 65)・T4(vitest 70)検証、契約の一致を確認しマージ。T5 開始
- 2026-12-19 T5d と追加の ADR・model 引き直しを独立に承認、マージ
- 2026-12-19 T5 検証(vitest 137 / cargo 65 / lint)・マージ。T6 を T6a/T6b に分けて並行開始
- 2026-12-19 T6a 検証(vitest 170)・マージ
- 2026-12-19 T6b 検証(合計 vitest 215 / cargo 65)・マージ。D23 を決定し T6c(修正)を開始
- 2026-12-19 T6c(D23)検証・Fable 承認・マージ(vitest 220)。T7: ビルド通過・起動で DB 作成を確認。画面の確認は headless WebKit で実施中
- 2026-12-19 T7 完了。T7f(見た目の修正 6 件)を検証・マージ。最終: vitest 223 / cargo 65 / lint / docs check / tauri build --debug すべて通過

## 要望との照合(2026-12-19、メインが確認)

| # | 要望 | 結果 | 根拠 |
|---|---|---|---|
| 1 | Tauri v2 + React 19 + materia-ui、mise で版を固定 | 満たす | mise.toml、package.json(materia-ui 0.1.3 固定)、tauri build 通過 |
| 2 | SQLite に保存、再起動後も残る | 満たす | cargo test(repo / db)、実機で行を入れて再起動しても残り、初期化が二重にならないことを確認 |
| 3 | どこからでも 1 キーで Inbox へ | 満たす | actions.test(C / ⌘N / + CAPTURE、連続入力)、shot 04 / 04b |
| 4 | 振り分けの手順(7 つの行き先) | 満たす | ClarifyDialog.test(7 行き先を通しで)、shot 05〜05f |
| 5 | 6 つの一覧 + 完了・ゴミ箱(戻せる) | 満たす | MainScreen.test、projectSections.test、shot 01 / 09 / 11 |
| 6 | プロジェクトと NO NEXT ACTION | 満たす | ProjectsView.test、shot 06 |
| 7 | コンテキストと NEXT の絞り込み | 満たす | MainScreen.test(←/→、情報の帯のクリック)、ConfigView.test、shot 02 |
| 8 | 週次レビュー 3 段階と最後の日付 | 満たす | ReviewView.test、shot 07a / 07 / 07c |
| 9 | キーボードだけで全部、マウスでも | 満たす | keyboardFlow.test ほか各 view のキーとクリックのテスト |
| 10 | 効果音と音のオン/オフ保存 | 満たす(実機の音は未確認) | sound.test、ConfigView.test。実機の WKWebView での発音はこのセッションでは確かめられない |
| 11 | EXP と ATB | 満たす | exp / atb のテスト、情報の帯、shot 11(期限切れは赤) |
| 12 | メニューは英語、本文は日本語(読みやすいフォント) | 満たす | shot 全般(T7f で漢字とかなの大きさを揃えた) |
| 13 | 個人利用、同梱のフォント・音をそのまま、音源をリポジトリに置かない | 満たす | 音源・フォントは npm 依存の中だけ(リポジトリに音源ファイルは無い) |
| 14 | FF7 の名前・画像・音楽を使わない、名前は QUESTLOG | 満たす | tauri.conf.json、画面の文言 |
| 15 | ドラッグとキーの並べ替え、順序を保存、CALENDAR は対象外 | 満たす | reorder.test、ProjectsView.test、cargo の D9 テスト、shot 10a / 10 / 10b |

### 残っている点

- 実機(Tauri の WKWebView)での画面・効果音・ドラッグの手触りは、OS の権限が無いため headless WebKit での確認にとどめた
- 小さいボタン(+ CAPTURE など)の "A" が、ライブラリのフォントの癖で Λ に近い形に見える
- 窓を開いている間、背後の一覧の手のカーソルは動いたまま(覆いで暗くなるだけ)
