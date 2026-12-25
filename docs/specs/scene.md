# 絵と紙、メニュー

すべての画面で共通の、画面の形とメニュー。見た目の決まりは `docs/ui.md` の「絵と紙」。

## 絵と紙

- どの画面も、風景の「絵」と、中身を載せる「紙」でできている。スマホの幅（640px 未満）では上に絵・下に紙、それ以上の幅では左に絵・右に紙。紙は絵に少し重なり、重なる側の角が丸い
- 640px 以上の幅では、絵は動かず、右の紙だけが送られる
- スマホの幅で下へ送ると
  - ホーム・解く画面・見直し：絵が低くなって上に残る（`docs/specs/home.md`・`docs/specs/solve.md`）
  - 問題の管理・取り込み・設定・結果：絵が「←」とメニューごと上へ流れる
  - 解く準備：1画面に収まり、送れない（`docs/specs/solve.md`）
- 絵の上の科目の名前（解く準備の見出しと、結果の「Python を解き終わりました」）は、スマホの幅では2行までにし、入らない分は「…」で切る（読み上げでは全部読まれる）。640px 以上では切らずに折り返す
- 絵は、読み上げでは読まれない。絵で伝えること（7日分の炎、進み具合、得点）は、文字か読み上げの名前でも伝わる
- 320px の幅でも、横にはみ出さない
- アプリ名は、ログインにだけ出す

## テーマ

- 絵と、紙・文字・線・ボタンの色は、設定で選んだテーマで変わる（`docs/specs/settings.md` の「テーマ」）。ログインを含むすべての画面で同じテーマになる
- 絵は、ホームとログイン、解く準備と問題の管理・取り込み・設定・見直し、解く画面、結果の4つの場面で変わる
- 緑（正解）・赤（不正解）・黄（不備）の色と、アプリのアイコンは、どのテーマでも同じ
- 画面の置き方と文言は、どのテーマでも同じ。ほかの仕様の画像は、テーマを書いていなければ一晩の旅のもの

| テーマ | ホーム | 解く準備 | 解く | 結果 |
| --- | --- | --- | --- | --- |
| 一晩の旅 | ![](screens/home-default-mobile.png) | ![](screens/setup-default-mobile.png) | ![](screens/solve-answered-mobile.png) | ![](screens/result-default-mobile.png) |
| 海の旅 | ![](screens/home-sea-mobile.png) | ![](screens/setup-sea-mobile.png) | ![](screens/solve-sea-mobile.png) | ![](screens/result-sea-mobile.png) |
| 山の旅 | ![](screens/home-mountain-mobile.png) | ![](screens/setup-mountain-mobile.png) | ![](screens/solve-mountain-mobile.png) | ![](screens/result-mountain-mobile.png) |
| 雪の夜汽車 | ![](screens/home-train-mobile.png) | ![](screens/setup-train-mobile.png) | ![](screens/solve-train-mobile.png) | ![](screens/result-train-mobile.png) |
| 星の海 | ![](screens/home-space-mobile.png) | ![](screens/setup-space-mobile.png) | ![](screens/solve-space-mobile.png) | ![](screens/result-space-mobile.png) |
| 桜の川 | ![](screens/home-sakura-mobile.png) | ![](screens/setup-sakura-mobile.png) | ![](screens/solve-sakura-mobile.png) | ![](screens/result-sakura-mobile.png) |
| 砂漠の気球 | ![](screens/home-desert-mobile.png) | ![](screens/setup-desert-mobile.png) | ![](screens/solve-desert-mobile.png) | ![](screens/result-desert-mobile.png) |
| 森のともしび | ![](screens/home-forest-mobile.png) | ![](screens/setup-forest-mobile.png) | ![](screens/solve-forest-mobile.png) | ![](screens/result-forest-mobile.png) |
| 灯台の岬 | ![](screens/home-lighthouse-mobile.png) | ![](screens/setup-lighthouse-mobile.png) | ![](screens/solve-lighthouse-mobile.png) | ![](screens/result-lighthouse-mobile.png) |
| 祭りの夜 | ![](screens/home-festival-mobile.png) | ![](screens/setup-festival-mobile.png) | ![](screens/solve-festival-mobile.png) | ![](screens/result-festival-mobile.png) |

## メニュー

- 絵の右上のボタン。ログイン・解く画面・見直しにはない
- 押すと「問題の管理」「設定」と、区切り線の下に「ログアウト」が開く。640px 以上では、右の紙の上に重なって開く
- もう一度押す・外側を押す・Esc・どれかを選ぶと閉じる
- ログアウトを押すとログインが終わり、ログインの画面に移る（そのあとの扱いは `docs/specs/sign-in.md`）

| 状態 | 表示 | スクリーンショット |
| --- | --- | --- |
| メニューを開いた | 問題の管理・設定・ログアウト | ![](screens/home-menu-open.png) |

## 「←」

- 絵の左上に置く。解く準備・問題の管理・設定ではホームへ、取り込みでは問題の管理へ移る
- ホームと結果には置かない（結果は、下の「ホームへ戻る」で移る）。解く画面では「やめる」、見直しでは「結果に戻る」が同じ場所に出る
