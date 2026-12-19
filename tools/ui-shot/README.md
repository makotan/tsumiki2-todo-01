# ui-shot

画面の見た目と操作を、OS の画面収録の許可なしで確かめるための道具です。
headless WebKit(macOS の WKWebView に最も近い)で `dist/` を開き、Tauri の IPC を
`src/test/fakeBackend.ts`(メモリ上)に差し替えて、場面ごとに PNG を保存します。
コンソールのエラー・警告とページの例外も表示します。`~/Library/Application Support` には触りません。

```
mise exec -- bun x playwright install webkit   # 初回だけ
mise exec -- bun tools/ui-shot/shot.ts         # OUT_DIR=出力先、SKIP_BUILD=1 で既存の dist を使う
```

- `playwright` は UI の確認用スクリーンショットのためだけに、devDependency に正確な版で固定しています
- 初期データは `inject.ts`(日本語の見本)。場面は `shot.ts` の `scenarios`
- PNG はコミットしません
