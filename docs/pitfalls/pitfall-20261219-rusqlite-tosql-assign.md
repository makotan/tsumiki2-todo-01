---
pitfall: 20261219-rusqlite-tosql-assign
title: rusqlite 0.44 で ToSql の実装が ToSqlOutput を見つけられずに落ちる
status: active
superseded_by: []
supersedes: []
topic: [rust, rusqlite]
summary: rusqlite 0.44 の ToSql::to_sql は Assign を受け取る形。ToSqlOutput を返す古い書き方は通らない
found: 2026-12-19
resolved_by: ""
---

# rusqlite 0.44 で ToSql の実装が ToSqlOutput を見つけられずに落ちる

## 症状

独自の型(状態の enum など)に `ToSql` を実装すると、次のエラーでコンパイルが通りません。

```
error[E0425]: cannot find type `ToSqlOutput` in module `rusqlite::types`
error[E0050]: method `to_sql` has 1 parameter but the declaration in trait `to_sql` has 2
```

## 原因

rusqlite 0.44 で `ToSql` の形が変わりました。`fn to_sql(&self) -> Result<ToSqlOutput<'_>>` ではなく、
`fn to_sql(&self, a: Assign) -> Result<()>` になり、`ToSqlOutput` は無くなっています。
ネット上の例や、AI が覚えている書き方の多くは古い形です。

## 対処

値を `Assign` に渡します。文字列にする型なら、`str` の実装に任せるのが簡単です。

```rust
impl rusqlite::types::ToSql for ItemStatus {
    fn to_sql(&self, a: rusqlite::types::Assign) -> rusqlite::Result<()> {
        self.as_str().to_sql(a)
    }
}
```

`FromSql`(`column_result(ValueRef) -> FromSqlResult<Self>`)は従来の形のままです。

## 教訓

依存を足した直後は、`~/.cargo/registry/src/*/<crate>-<版>/src` で trait の定義を確かめてから書きます。

## 出典

- `rusqlite-0.44.0/src/types/to_sql.rs` の `pub trait ToSql`
