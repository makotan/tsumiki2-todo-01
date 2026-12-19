---
pitfall: 20261219-rtl-cleanup-globals-false
title: 2 本目のテストで「Found multiple elements」になる(前のテストの画面が残る)
status: resolved
superseded_by: []
supersedes: []
topic: [vitest, testing-library]
summary: globals false だと RTL の自動の後片付けが効かない。setup で afterEach(cleanup)
found: 2026-12-19
resolved_by: src/test/setup.ts の afterEach で cleanup() と clearMocks() を呼ぶ
---

# 2 本目のテストで「Found multiple elements」になる(前のテストの画面が残る)

## 症状

同じファイルの 2 本目以降のテストで、次のエラーになります。

```
TestingLibraryElementError: Found multiple elements with the text: items=1
```

## 原因

`vite.config.ts` の `test.globals` が `false` です。React Testing Library は、グローバルの `afterEach` があるときだけ、描いた画面を自動で外します。`globals: false` ではそれが無いので、前のテストの画面が `document.body` に残ります。

## 対処

`src/test/setup.ts` に次を足しました。`mockIPC` の偽のバックエンドも、テストごとに外します。

```ts
afterEach(() => {
  cleanup();
  clearMocks();
});
```
