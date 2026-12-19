---
function: 20261219-sound-setting
title: 音の設定
status: accepted
superseded_by: []
amended_by: []
supersedes: []
topic: [sound, setting]
summary: 効果音を鳴らす/鳴らさないを切り替え、設定として保存する
from: ai
---
# 音の設定

## 概要

カーソルの移動・決定・取り消しの効果音を、鳴らすか鳴らさないかを切り替えられます。
切り替えは `sound_enabled` として保存するので、再起動しても残ります。
効果音はライブラリに同梱のものをそのまま使い、音源ファイルをリポジトリに置きません。

## 振る舞い

- 音は、カーソル移動・決定・取り消しの 3 つの操作で鳴ります
- 設定は CONFIG の画面で切り替えます
- 切り替えると、すぐに `set_setting` で `sound_enabled` を `true` か `false` に保存します
- 起動のときに `sound_enabled` を読み、音を鳴らすかを決めます
- `sound_enabled` の保存が無い初回は、音を鳴らす側(`true`)として扱います。初回から FF7 の感触を出すためです

## 関連

- [設定のモデル](../model/model-20261219-setting.md)
- [CONFIG 画面](../screen/screen-20261219-config.md)
- [アプリの技術構成](../../adr/20261219-app-stack.md)
