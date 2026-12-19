---
pitfall: 20261219-pixel-font-kana-mixed-size
title: 日本語の仮名だけピクセルフォントで小さく、漢字は Hiragino で大きく出る
status: active
superseded_by: []
supersedes: []
topic: [font, css, materia-ui]
summary: Reactor7 は仮名の字形を持つ。英字だけの unicode-range の別名を作り、日本語は size-adjust した 1 書体へ落とす
found: 2026-12-19
resolved_by: ""
---

# 日本語の仮名だけピクセルフォントで小さく、漢字は Hiragino で大きく出る

## 症状

`--mako-font` を `"Reactor7", ..., "Hiragino Sans"` にして日本語をシステムのフォントへ落としたつもりでも、
「歯医者**の**予約**を**入**れる**」のように、仮名だけが小さいピクセルの字、漢字は大きな Hiragino の字になり、
一行の中で字の大きさと書体がばらつきます。`@自宅` のような記号まじりの語も大きさがそろいません。

## 原因

- materia-ui の `Reactor7`(`--mako-font`)は英字だけでなく**仮名の字形も持っています**。フォントの落とし先は「その字形を持つ最初の書体」なので、仮名は Reactor7、漢字だけが Hiragino になります
- 落とし先の Hiragino は `--mako-font-size`(32px)のまま描かれ、Reactor7 の見た目の大きさ(字面が em に比べて小さい)より大きく見えます

## 対処

`src/index.css` で、ライブラリと同じフォントファイルを指す**英字だけの別名**を `unicode-range` 付きで作り、
日本語は `size-adjust` を付けた 1 つの別名に落とします。

```css
@font-face {
  font-family: "QL Latin";
  src: url("../node_modules/@bruceblay/materia-ui/dist/fonts/Reactor7.woff") format("woff");
  unicode-range: U+0000-024F, U+2000-206F, U+2190-21FF, U+25A0-25FF;
}
@font-face {
  font-family: "QL JP";
  src: local("HiraginoSans-W4"), local("Hiragino Sans W4"), local("HiraKakuProN-W3");
  size-adjust: 68%;
}
:root { --mako-font: "QL Latin", "QL JP", "Reactor7 Fallback", "Hiragino Sans", sans-serif; }
```

- ピクセルフォント(`--mako-font-pixel`、silkscreen-700)も同じく `"QL Pixel"` を作る(太さ 700 の `"QL JP"` も用意する)
- フォントファイルはパッケージの `exports` に無いので、`node_modules` からの相対パスで指す(Vite が束ねる)
- `local()` は PostScript 名(`HiraginoSans-W4`)と正式名の両方を並べる
- 大きさは `tools/ui-shot` の PNG で英字の大文字と見比べて決める(68% で漢字・仮名がそろう)

## 教訓

「日本語は後ろの書体に落ちる」と思い込まない。先頭の書体がどの文字の字形を持つかを確かめ、範囲は `unicode-range` で自分で決める。
