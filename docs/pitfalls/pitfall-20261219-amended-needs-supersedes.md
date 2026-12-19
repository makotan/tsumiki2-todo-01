---
pitfall: 20261219-amended-needs-supersedes
title: 仕様を amended で引き直すと、新しい文書の supersedes が空だと check.ts が赤になる
status: active
superseded_by: []
supersedes: []
topic: [spec, adr, check]
summary: amended_by で指された新しい文書は、supersedes に引き直した側の ID を入れないと双方向の検査で落ちる
found: 2026-12-19
resolved_by: ""
---
# 仕様を amended で引き直すと、新しい文書の supersedes が空だと check.ts が赤になる

## 症状

既存の仕様を `status: amended`、`amended_by: [<新 ID>]` にしました。新しい文書の `supersedes` を `[]` にしておくと、`tools/docs/check.ts` が参照の双方向のエラーを出します。

## 原因

検査(`skills/ADR/adr/doc-check.ts`。仕様の検査からも呼ばれます)は、`amended_by` に挙がった文書の `supersedes` に、引き直された側の ID があることを求めます。

## 対処

- 新しい文書の `supersedes` に、引き直した既存の文書の ID を入れます。
- 既存の文書は `status: amended` のままにします。superseded にはしません。

## 教訓

引き直しを依頼するときは、「新しい文書の supersedes に引き直す対象の ID を入れる」と指示に書いておきます。
