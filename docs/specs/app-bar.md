# 上のバー

## 上のバー

- Login と解く画面以外の、すべての画面のいちばん上に出る（今は Home・Manage・Import・Setup・Result・Settings）。解く画面（Solve）の上のバーは `docs/specs/solve.md`
- ページを下へ送っても、画面のいちばん上に残る。中身はその下に隠れ、ダイアログは上に出る。読み込み中とエラーのときも同じ
- 左にロゴとアプリ名（memory-forge）。押すと Home に移る
- 右に「ログアウト」。押すとログインが終わり、Login に移る（そのあとの扱いは `docs/specs/sign-in.md`）

| 状態 | 表示 | スクリーンショット |
| --- | --- | --- |
| 通常 | 左にロゴとアプリ名、右にログアウト | ![](screens/home-default.png)（Home の画像の、上のバーの部分） |
| ページを送ったところ（スマホの幅） | 上のバーが上に残り、中身がその下に隠れる | ![](screens/home-scrolled-mobile.png) |
