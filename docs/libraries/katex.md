# KaTeX

書いた時点のバージョン：katex 0.19.1

## 簡単な説明

TeX の書き方の数式を、HTML と MathML にするライブラリ。数式の形は、付いてくる CSS と書体（KaTeX_Main など）で組む。HTML を作ったものと同じ版の CSS を読み込まないと、崩れることがある。

- 公式：https://katex.org/docs/browser （CSS と書体の置き方は https://katex.org/docs/font ）

## このプロジェクトで使っている部分

- `katex/dist/katex.min.css` だけを、`src/styles/globals.css` で読み込む。書体のファイルは、ビルドのときに Next.js がこの CSS からたどって配る
- 数式を HTML にするのは kinari-md（`docs/libraries/kinari-md.md`）の中の katex で、アプリから `katex` の関数は呼ばない
- 数式の大きさと上下の余白は、`src/styles/question-body.css` で上書きする
- 版の決まりは、`docs/design.md` の「問題文・選択肢・解説の表示」
