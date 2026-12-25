# 10個のテーマから、画面の絵と色を選べる（#175）

## なぜ

勉強を続けたくなるように、気分に合わせて画面の雰囲気を変えたい。#174 で全画面を絵と紙の新しいデザインにしたが、絵と色は「一晩の旅」の1つしかない。

## 影響する今の仕様

- `docs/specs/settings.md`：「テーマ」の欄を足す
- `docs/specs/scene.md`：「絵と紙」に、絵と色がテーマで変わることを足す
- `docs/specs/solve.md`：絵の進み具合のしるしが、テーマで変わる
- `docs/specs/home-screen-app.md`：画面のいちばん上の帯の色が、テーマで変わる
- `docs/overview.md`：「主な機能」の設定（「ライト・ダークの切り替え」に、テーマを足す）と「用語」（テーマ・明るさ）

## 使う場面

1. スマホで毎晩解いている人が、設定で「海の旅」の絵を押すと、その場で設定の画面の絵と色が海に変わる。ホームに戻るとヨットの浮かぶ海、解く画面では潜水艦が進み、次の日に開いても海のまま
2. 同じ人が PC で開くと、PC ではまだ選んでいないので「一晩の旅」で出る。PC では「星の海」を選び、明るさは「ダーク」にする

## 受け入れ条件

### 選ぶ

- 設定のいちばん上に「テーマ」の欄がある。説明は「絵と色が、どの画面でも変わります。この端末に保存します。」
- 10個のテーマを、ホームの絵の見本と名前で並べる。順番は、一晩の旅・海の旅・山の旅・雪の夜汽車・星の海・桜の川・砂漠の気球・森のともしび・灯台の岬・祭りの夜
- 1つだけ選べる。選んでいるものは、枠と check の印が付き、名前が太字になる
- 押すと、その場で画面の絵と色が変わる（保存のボタンはない）
- キーボードと読み上げで、1つを選ぶものとして使える（矢印キーで移り、名前と、選んでいるかが読まれる）
- まだ選んだことがなければ「一晩の旅」。覚えた値が知らないものでも「一晩の旅」
- 覚えられないブラウザ（保存を止めているなど）でも、エラーにならない

### 効くところ

- ログインを含むすべての画面で、絵と色が選んだテーマになる
- 開いた瞬間から、選んだテーマで出る（「一晩の旅」が一瞬見えることがない）
- 読み込み直しても、閉じて開き直しても、選んだテーマのまま。ログアウトしても変わらない
- ほかのタブで選び直すと、開いているタブも変わる（今の明るさと同じ）
- 明るさ（端末に合わせる・ライト・ダーク）とは別に選べる。どのテーマにもライトとダークがある
- 緑（正解）・赤（不正解）・黄（不備）の色と、アプリのアイコンは、テーマで変わらない
- どのテーマでも、ライトとダークの両方で、紙の上と絵の上の文字が読める（#174 と同じ明るさの差）
- スマホの画面のいちばん上の帯は、選んだテーマの絵とつながって見える

### 解く画面の絵

- 進み具合の見せ方は、テーマごとに変わる：月（一晩の旅）・潜水艦（海）・旗（山）・汽車（雪の夜汽車）・ロケット（星の海）・舟（桜の川）・気球（砂漠）・ランタン（森）・小舟（灯台）・ちょうちん（祭り）
- 数え方は今と同じ：12問までは1問ずつ正解・不正解のしるしを残し、13問からは今いる場所だけを出す。飛ばした問題は場所を空ける
  - 祭りの夜は、13問からも、ひもに並ぶちょうちんを、進んだ割合まで灯す
- スマホで下へ送って絵が低くなっても、今いる場所の絵が見える（一晩の旅は今のまま）。「やめる」と正解・不正解の数・番号は、絵に重なっても読める。数が3桁のときも
  - 読めないところは、文字の後ろの絵だけを弱くする。灯台の岬の光のほか、山の旅の白い峰と、星の海の惑星が、数に近い

## 画面

### テーマが持つ値

絵の形と色は [art-values.md](2026-12-25-choose-scene-theme/art-values.md) と `2026-12-25-choose-scene-theme/art/` の SVG。紙・文字・ボタンの色は、色相の3つの数字だけがテーマで変わり、明るさと濃さは `src/styles/tokens.css` の今の式のまま。

| 名前 | 英語の名前 | --hue-base | --hue-accent | --hue-ink | スマホの上の帯 |
| --- | --- | --- | --- | --- | --- |
| 一晩の旅 | night | 305 | 38 | 295 | #19173d（今と同じ） |
| 海の旅 | sea | 215 | 195 | 225 | #0e485f |
| 山の旅 | mountain | 245 | 45 | 250 | #1a375f |
| 雪の夜汽車 | train | 268 | 75 | 268 | #0f1637 |
| 星の海 | space | 285 | 325 | 280 | #0c0b28 |
| 桜の川 | sakura | 350 | 0 | 335 | #331d41 |
| 砂漠の気球 | desert | 48 | 45 | 195 | #0e3242 |
| 森のともしび | forest | 160 | 145 | 165 | #0c222b |
| 灯台の岬 | lighthouse | 232 | 88 | 240 | #121e3c |
| 祭りの夜 | festival | 20 | 62 | 5 | #200e2c |

- 上の帯の色は、一晩の旅と同じ決め方：解く準備の絵のいちばん上の色に、文字の下の暗がり（#0a0c1e、40%）を重ねた色
- 文字の下の暗がりと、ダークで絵を暗くする強さは、どのテーマも今と同じ

### 画像を見るときの注意

- 画像と文が違うときは、文に合わせる
- 画像は、絵と色を合わせるためのもの。置き方・文言・文字の大きさは、今の本番（`docs/specs/screens/`）に合わせる。見本のデータ（数、並び）は、画面どうしで合っていないところがある
- 一晩の旅の画像は撮っていない（今の本番と同じ）。見直しも、今の本番と同じ場面の絵を使う

### 設定（settings）

- 「テーマ」の見本：ホームの絵を 390×230 の比で小さく見せ、角は md。その下に名前（sm）。間は横 12px・縦 16px
- 選んでいるものは、見本の外に、紙の色の 3px のすき間をあけて mark の 3px の枠。右上に、紙の色の 24px の丸と check。名前は太字、選んでいないものは muted
- 見本の絵は、明るさをダークにしても暗くしない

| 状態 | 表示 | スクリーンショット |
| --- | --- | --- |
| 通常 | いちばん上に「テーマ」。見本は 640px 未満で2列、640px 以上で3列、1024px 以上で5列。その下に、明るさ・Google アカウント | ![](2026-12-25-choose-scene-theme/settings-default.png) ![](2026-12-25-choose-scene-theme/settings-default-mobile.png) |
| 別のテーマを選んだ | 選んだ見本に枠と check。画面の絵と色が変わる | ![](2026-12-25-choose-scene-theme/settings-sea.png) |
| 別のテーマで、ダーク | 同じテーマの暗い色 | ![](2026-12-25-choose-scene-theme/settings-sea-dark.png) |

### ホーム・解く準備・解く・結果（ライト）

絵と、線・選んでいるもの・主な操作のボタンの色が変わる。問題の管理・取り込み・設定は解く準備の絵、ログインはホームの絵を使う（今と同じ）。

| テーマ | ホーム | 解く準備 | 解く | 結果 |
| --- | --- | --- | --- | --- |
| 海の旅 | ![](2026-12-25-choose-scene-theme/home-sea.png) ![](2026-12-25-choose-scene-theme/home-sea-mobile.png) | ![](2026-12-25-choose-scene-theme/setup-sea.png) ![](2026-12-25-choose-scene-theme/setup-sea-mobile.png) | ![](2026-12-25-choose-scene-theme/solve-sea.png) ![](2026-12-25-choose-scene-theme/solve-sea-mobile.png) | ![](2026-12-25-choose-scene-theme/result-sea.png) ![](2026-12-25-choose-scene-theme/result-sea-mobile.png) |
| 山の旅 | ![](2026-12-25-choose-scene-theme/home-mountain.png) ![](2026-12-25-choose-scene-theme/home-mountain-mobile.png) | ![](2026-12-25-choose-scene-theme/setup-mountain.png) ![](2026-12-25-choose-scene-theme/setup-mountain-mobile.png) | ![](2026-12-25-choose-scene-theme/solve-mountain.png) ![](2026-12-25-choose-scene-theme/solve-mountain-mobile.png) | ![](2026-12-25-choose-scene-theme/result-mountain.png) ![](2026-12-25-choose-scene-theme/result-mountain-mobile.png) |
| 雪の夜汽車 | ![](2026-12-25-choose-scene-theme/home-train.png) ![](2026-12-25-choose-scene-theme/home-train-mobile.png) | ![](2026-12-25-choose-scene-theme/setup-train.png) ![](2026-12-25-choose-scene-theme/setup-train-mobile.png) | ![](2026-12-25-choose-scene-theme/solve-train.png) ![](2026-12-25-choose-scene-theme/solve-train-mobile.png) | ![](2026-12-25-choose-scene-theme/result-train.png) ![](2026-12-25-choose-scene-theme/result-train-mobile.png) |
| 星の海 | ![](2026-12-25-choose-scene-theme/home-space.png) ![](2026-12-25-choose-scene-theme/home-space-mobile.png) | ![](2026-12-25-choose-scene-theme/setup-space.png) ![](2026-12-25-choose-scene-theme/setup-space-mobile.png) | ![](2026-12-25-choose-scene-theme/solve-space.png) ![](2026-12-25-choose-scene-theme/solve-space-mobile.png) | ![](2026-12-25-choose-scene-theme/result-space.png) ![](2026-12-25-choose-scene-theme/result-space-mobile.png) |
| 桜の川 | ![](2026-12-25-choose-scene-theme/home-sakura.png) ![](2026-12-25-choose-scene-theme/home-sakura-mobile.png) | ![](2026-12-25-choose-scene-theme/setup-sakura.png) ![](2026-12-25-choose-scene-theme/setup-sakura-mobile.png) | ![](2026-12-25-choose-scene-theme/solve-sakura.png) ![](2026-12-25-choose-scene-theme/solve-sakura-mobile.png) | ![](2026-12-25-choose-scene-theme/result-sakura.png) ![](2026-12-25-choose-scene-theme/result-sakura-mobile.png) |
| 砂漠の気球 | ![](2026-12-25-choose-scene-theme/home-desert.png) ![](2026-12-25-choose-scene-theme/home-desert-mobile.png) | ![](2026-12-25-choose-scene-theme/setup-desert.png) ![](2026-12-25-choose-scene-theme/setup-desert-mobile.png) | ![](2026-12-25-choose-scene-theme/solve-desert.png) ![](2026-12-25-choose-scene-theme/solve-desert-mobile.png) | ![](2026-12-25-choose-scene-theme/result-desert.png) ![](2026-12-25-choose-scene-theme/result-desert-mobile.png) |
| 森のともしび | ![](2026-12-25-choose-scene-theme/home-forest.png) ![](2026-12-25-choose-scene-theme/home-forest-mobile.png) | ![](2026-12-25-choose-scene-theme/setup-forest.png) ![](2026-12-25-choose-scene-theme/setup-forest-mobile.png) | ![](2026-12-25-choose-scene-theme/solve-forest.png) ![](2026-12-25-choose-scene-theme/solve-forest-mobile.png) | ![](2026-12-25-choose-scene-theme/result-forest.png) ![](2026-12-25-choose-scene-theme/result-forest-mobile.png) |
| 灯台の岬 | ![](2026-12-25-choose-scene-theme/home-lighthouse.png) ![](2026-12-25-choose-scene-theme/home-lighthouse-mobile.png) | ![](2026-12-25-choose-scene-theme/setup-lighthouse.png) ![](2026-12-25-choose-scene-theme/setup-lighthouse-mobile.png) | ![](2026-12-25-choose-scene-theme/solve-lighthouse.png) ![](2026-12-25-choose-scene-theme/solve-lighthouse-mobile.png) | ![](2026-12-25-choose-scene-theme/result-lighthouse.png) ![](2026-12-25-choose-scene-theme/result-lighthouse-mobile.png) |
| 祭りの夜 | ![](2026-12-25-choose-scene-theme/home-festival.png) ![](2026-12-25-choose-scene-theme/home-festival-mobile.png) | ![](2026-12-25-choose-scene-theme/setup-festival.png) ![](2026-12-25-choose-scene-theme/setup-festival-mobile.png) | ![](2026-12-25-choose-scene-theme/solve-festival.png) ![](2026-12-25-choose-scene-theme/solve-festival-mobile.png) | ![](2026-12-25-choose-scene-theme/result-festival.png) ![](2026-12-25-choose-scene-theme/result-festival-mobile.png) |

### 10個を並べたもの

左上から右へ、設定に並ぶ順。

| 画面 | スクリーンショット |
| --- | --- |
| ホーム（ダーク） | ![](2026-12-25-choose-scene-theme/all-home-dark-mobile.png) |
| 解く準備（ダーク） | ![](2026-12-25-choose-scene-theme/all-setup-dark-mobile.png) |
| 解く（ダーク） | ![](2026-12-25-choose-scene-theme/all-solve-dark-mobile.png) |
| 結果（ダーク） | ![](2026-12-25-choose-scene-theme/all-result-dark-mobile.png) |
| ログイン | ![](2026-12-25-choose-scene-theme/all-login-mobile.png) |
| 解く：送って絵が低くなったところ | ![](2026-12-25-choose-scene-theme/all-solve-scrolled-mobile.png) |
| 解く：問題が多い（100問） | ![](2026-12-25-choose-scene-theme/all-solve-many-mobile.png) |

## やらないこと

- テーマを自分で作る・色だけを選ぶ
- 時間や季節で、自動でテーマを変える
- 絵を動かす（アニメーション）
- アプリのアイコンと、ホーム画面から開いた直後の地の色を、テーマで変える

## 先に要る機能

- #174（全画面の新しいデザイン）。main に入っている

## 決まっていないこと

- [x] 選んだテーマは、端末ごとに覚える？（推す答え：端末ごと。良い点：プロトタイプの文言「この端末に保存します。」と、今の明るさと同じ。ログインの画面にも効く。悪い点：PC とスマホで別々に選ぶ。比べた案：アカウントに持つ → 1回選べば全部の端末で変わるが、データベースに持つものが増え、ログインする前の画面には効かない） → 端末ごと
- [x] 灯台の岬の解く画面は、（スマホで送って絵が低くなったとき）灯台の光が正解・不正解の数に重なって読みにくい。どう直す？（推す答え：数の後ろの光だけを弱くする。良い点：絵の形はそのまま。悪い点：光の筋が、右上で薄くなる。比べた案：灯台を低くして光を下げる → 光の強さは残るが、進む小舟と重なる） → 数の後ろの光だけを弱くする
- [x] 画像を比べるテストは、どこまで撮る？（推す答え：全画面は今までどおり「一晩の旅」だけ。ほかの9つは、ホーム・解く準備・解く・結果の4つを、スマホの幅のライトだけ撮る（36枚増える）。文字の明るさの差は、10個ともライトとダークで測る。良い点：絵の崩れと読みにくさに気づける。悪い点：PC の幅とダークの絵の崩れには気づきにくい。比べた案：全テーマで全画面 → 約900枚増え、時間がかかりすぎる） → 全画面は「一晩の旅」だけ。ほかの9つは主な4つの画面を、スマホの幅のライトだけ。文字の明るさの差は、10個ともライトとダークで測る
- [x] 10個を1つの PR で入れる？（推す答え：1つ。良い点：選ぶ欄に、最初から10個並ぶ。悪い点：PR が大きい。比べた案：仕組みと3つのテーマを先に入れ、残りを次の PR にする → 1つずつは見やすいが、その間は選べるものが少ない） → 1つの PR

## 技術の確認表

| 項目 | 当てはまるもの | 決めた人 |
| --- | --- | --- |
| 保存するデータ | 選んだテーマ。端末（ブラウザ）に持ち、データベースには持たない | 人 |
| 外部サービス | なし | — |
| 認証・権限 | なし | — |
| 費用 | なし | — |
| 個人情報 | なし | — |
| デプロイの環境 | なし | — |
| 新しいライブラリ | なし（絵は SVG を自分で描く） | — |
| 取り消せない操作 | なし（いつでも選び直せる） | — |
| 共通の部品・トークン | 色相の3つの値（`--hue-*`）と上の帯の色を、テーマごとに上書きする。絵の部品が全画面で変わる | 人（この仕様の合意） |
| `docs/design.md` の決まり | 「テーマ」：上の帯の色を1色にする決まりを、テーマごとの色に変える。言葉を、テーマ（絵と色）と明るさ（ライト・ダーク）に分ける | 人（この仕様の合意） |

## AIが決めたこと

- 言葉は「テーマ」を絵と色、「明るさ」をライト・ダークに使う。理由：#174 で、画面の文言はもうそうなっている。`docs/design.md` とコードの中の「テーマ」を合わせて直す
- 解く画面で飛ばした問題は、どのテーマでも場所を空ける。理由：#174 と同じ
- 上の帯の色は、テーマごとに、絵のいちばん上に近い色にする。理由：1色のままだと、緑や青の絵で帯だけ紫に見える
- 山の旅の峰と星の海の惑星も、数が読みにくいときは、灯台の光と同じく数の後ろだけを弱くする。理由：合意した直し方と同じで、絵の形が変わらない
