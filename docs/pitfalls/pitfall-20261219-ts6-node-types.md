---
pitfall: 20261219-ts6-node-types
title: TypeScript 6 で node:crypto が見つからず tsc が落ちる
status: active
superseded_by: []
supersedes: []
topic: [typescript, vitest]
summary: TS 6 は @types を自動で読まない。tsconfig に "types": ["node"] を足す
found: 2026-12-19
resolved_by: ""
---

# TypeScript 6 で node:crypto が見つからず tsc が落ちる

## 症状

Vitest の setup ファイル(`src/test/setup.ts`)で `node:crypto` を読むと、`bun x tsc --noEmit` が次のエラーで落ちます。`@types/node` は入れてあるのに起きます。

```
error TS2591: Cannot find name 'node:crypto'. Do you need to install type definitions for node?
```

## 原因

TypeScript 6 は `node_modules/@types` の型を自動では読み込みません。`types` に書いたものだけが対象になります。

## 対処

`@types/node` を devDependencies に入れ、`tsconfig.json` の `compilerOptions` に `"types": ["node"]` を足します。あわせて `vite.config.ts` の `@ts-expect-error`(テンプレートが `node:process` のために置いたもの)は不要になるので外します。残すと `tsconfig.node.json` の検査で「未使用の directive」として落ちます。
