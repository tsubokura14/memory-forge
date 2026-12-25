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
- 覚えられないブラウザで押したときは、その場の画面だけ変え、読み込み直すと「一晩の旅」に戻る。理由：「押すと、その場で変わる」を守れる。比べた案：明るさと同じく、何も変えない → 押しても動かないように見える
- 開いた瞬間から選んだ絵で出すために、サーバーの HTML に10個の絵をすべて入れ、CSS で1つだけ見せ、画面が動き出したら1つに減らす。比べた案：絵を SVG のファイルにして背景に置く → 読み込みが終わるまで絵が空になる。cookie に覚えてサーバーで選ぶ → 全画面が開くたびに組み立てる画面になる（`docs/design.md` の「テーマ」）
- 上の帯の色の `<meta name="theme-color">` は、React ではなく `<head>` のスクリプトが作る。理由：React が作った meta をスクリプトで書き換えると、React が食い違いに気づいてもう1つ足す
- 解く画面で絵が低くなったとき、一晩の旅のほかは、絵を少し上へずらす（残す割合は 0.4）。理由：道が低い絵では、ずらさないと今いる場所が紙に隠れる
- 祭りの夜の13問からは、10個の場所のうち、今いる場所より前を灯し、今いる場所に重なるちょうちんと点は出さない。理由：大きいちょうちんと重なって見えるため
- 祭りの夜のホームのちょうちんの列は、たるみを決まった長さ（26）のままにし、両端の高さの差（0.04H）のほうを決まった長さ（11.2。H=281 のときの値）にして、真ん中の高さを 0.22H に置く。理由：高さの割合と決まった長さは、1本のひもに混ぜられない。比べた案：たるみを H の割合にする → PC の幅でひもが見本の3倍近く垂れる
- 雪の夜汽車で問題が11・12問のときは、1両の幅を問題の間に合わせて縮める。理由：決めた幅（30）のままだと車両が重なる
- 雪の夜汽車の結果の家並みは、種を `art-values.md` の 57 から 112 に変える。理由：散らす並びは画像と同じにならず、57 だと真ん中の家が高くなって、スマホの幅で得点の文字に重なる
- 桜の川の花びらは、`art-values.md` の数をすべて絵の中に散らすので、画像より多く見える。理由：画像では、半分ほどが絵の外に出ている。画像と文が違うときは文に合わせる
- 文字の後ろを弱くする覆いは、解く画面のほか、ホームの連続日数・解く準備の見出し・結果の見出しにも、足りないテーマだけに置く。解く画面では、低くなるにつれて濃くする（星の海の惑星の前だけは、いつも出す）。理由：低くなる前は足りていて、覆うと絵が弱くなるだけのため。ホームは、390px より狭い幅と、雪の夜汽車の 391〜639px では、幅で絵の中のものが文字の後ろへ動くので濃くする。解く準備と結果も、391〜639px で足りないテーマだけ濃くする
- 解く画面で絵が低くなると、山の旅の雪は 0.15、旗の棒は 0.5、砂漠の気球の縞は 0.3 の濃さまで薄くする。理由：明るい部分が覆いの濃さを決めていて、旗と気球が覆いの後ろで分からなくなっていた。比べた案：覆いだけを濃くする → 旗の布がほとんど消える
- 解く画面で絵が低くなったときの覆いは、391〜639px の幅では、足りないところを 390px 以下より濃くする。桜の川だけは、520〜639px の幅で、低くなる前から正解・不正解の数の後ろを覆う。理由：広い幅では絵が大きくなり、数の後ろに来るものが変わる。比べた案：390px も同じ濃さにする → 足りている幅の絵まで弱くなる
- 低くなった絵で「今いる場所が見える」は、紙に隠れずに半分より多く見えることとする。理由：山の旅の1問目は旗の台が、祭りの夜の真ん中はちょうちんの下の端が、合意した「残す割合 0.4」でも紙にかかる。比べた案：割合をもっと小さくする → 今いる場所が数に重なり、数の後ろを濃く覆うことになる
- 桜の川の結果の花びらは、得点の丸の後ろに散らす。雪の夜汽車の結果の家並みは、幅が 390px より広いスマホの幅で、丸に対する高さを幅 390 のときと同じに保つ。理由：640px に近い幅では、屋根が得点の文字に重なる
- 設定のテーマの印（枠と check）は、画面が動き出すまでは、どのテーマにも付けない。理由：サーバーは選んだテーマを知らない。比べた案：明るさのボタンと同じく最初の値（一晩の旅）に付ける → 違うテーマが一瞬選ばれて見える
- 設定のテーマを、キーボードで選んでいるところの枠は、選んだ印の枠の外側に、名前まで囲んで出す。理由：同じ場所に出すと、選んだ印の枠と重なって見えない
- ほかのタブで選び直したときに開いているタブも変わるのは、テーマだけにする。受け入れ条件には「今の明るさと同じ」とあるが、今の明るさはほかのタブに伝わらない。理由：明るさの動きを変えるのは、この仕様の範囲の外のため
- 今までの明るさの `data-theme` と、端末に覚える名前 `theme` は変えない。理由：kinari-md が `data-theme` を読む。覚える名前を変えると、選んだ明るさが消える

## 設計

### テーマを覚え、付ける

- `src/components/scene-theme.ts`（新しい）：テーマの一覧（英語の名前と画面の名前。設定に並ぶ順）、読む・選ぶ・知らせる処理、`<head>` に入れるスクリプト
  - `localStorage` の `scene-theme` に英語の名前で持つ。`<html>` の `data-scene-theme` に付ける。知らない値・ないとき・読めないときは `night`
  - 画面は `localStorage` ではなく `data-scene-theme` を読む（覚えられないブラウザでも、その場で変わるように）
  - スクリプトは、描く前に `data-scene-theme` を付け、`<meta name="theme-color">` を作る。`storage` イベントでも付け直す（ほかのタブで選んだとき）。React の側も同じイベントで描き直す
  - 上の帯の色は、`readAppColors()` の値（テーマごとの表）を `src/app/layout.tsx` からスクリプトに渡す。`viewport.themeColor` はやめる
- `src/components/theme.ts` → `src/components/brightness.ts`、`theme-picker.tsx` → `brightness-picker.tsx`。中の名前も Theme から Brightness に変える（`app-colors.ts` の `ThemeName` も）。動きは変えない
- `src/styles/tokens.css`：`:root` は一晩の旅のまま。後ろに `[data-scene-theme="sea"]` などの9つの区切りを足し、`--hue-base`・`--hue-accent`・`--hue-ink`・`--color-scene-bar` だけを上書きする
- `src/server/app-colors.ts`：`tokenColor` でテーマも選べるようにする。`AppColors` の `bar` をテーマごとの表にする。`launch` は一晩の旅のまま
- データベースの変更はない

### 絵

- `src/components/scene/art/`（新しい）：テーマごとに1ファイル（`night.ts(x)`・`sea.ts(x)` …）と、共通の形（稜線・星・もみの木・雪山・光など）、型。`night-journey.ts` はここへ移す
  - テーマは、場面（`home`・`setup`・`solve`・`result`）ごとの絵と、解く絵の道（t → 位置）、今いる場所の絵、しるしの絵を持つ
  - 絵は「空のグラデーション」と、奥から手前に並ぶ層。層の置き方は2つ
    - 形を崩さない層：y（絵の高さに対する割合）と、幅 390 での長さの dy で決めた高さに、幅だけに合わせて大きくなる SVG を置く。ヨット、灯台、稜線など
    - 縦に伸びる層：絵の全体に広げ、縦だけ絵の高さに合わせて伸びる SVG。長さが H で決まるもの（雪山、海藻、水の中の光など）。線の太さはゆがませない
  - もみの木だけは、1本ずつ、絵の高さに対する割合の高さで置き、横幅は形の縦横の比で決める（`aspect-ratio`）。広い幅でも、合意した画像（`home-forest.png` など）のように横にも大きくなり、細長くならない
  - 散らすもの（星・雪・花びら・もみの木など）は、決まった種の乱数で並べ、小数を丸める（サーバーとブラウザで同じ HTML にするため）
  - グラデーションの id が、同じ画面のほかの絵（設定の見本など）とぶつからないようにする
- `SceneArt`（`scene-art.tsx`）はテーマと場面を受け取って1つの絵を描く。`SceneLayout` は、その上の `ThemedArt`（新しい。ブラウザで動く部品）を置く
  - サーバーと、動き出す最初の描画では10個を出し、`scene.css` が `data-scene-theme` と同じものだけを見せる。動き出したら、描く前に、選んだ1つだけにする
  - ほかの画面から戻ったとき（隠れて残っていた画面）は、`useLayoutEffect` で、見える前に今のテーマに合わせる
- `src/server/solve/trail.ts`：位置（x, y）ではなく道の上の t を返す。13問からの決まりは変えない。位置に直すのは絵の側
- 一晩の旅の見た目は、1点も変えない（今の基準の画像がそのまま通る）

### 解く画面の読みやすさ

- `scene.css`：一晩の旅のほかは、解く画面の `--stay` を 0.4 にする
- 数と「やめる」の後ろだけを、縁をぼかした空の色で薄く覆う（`solve-nav.tsx`。一晩の旅では出さない）。灯台の光は、`art-values.md` のとおり光そのものも弱くする
- 明るさの差は `e2e/scene.spec.ts` で、10個とも測る。ホームなどの文字で足りないところも、文字の後ろの絵だけを弱くする

### 設定

- `src/app/(app)/settings/scene-theme-picker.tsx`（新しい）。ブラウザの `<input type="radio">` を見えなくして使う（矢印キーと読み上げを、ブラウザに任せるため）。見本は `SceneArt` のホームの絵で、文字の下の暗がりとダークの暗さを付けない

### 理由と前提の置き場所

- `docs/design.md`：「テーマ」（テーマと明るさ、覚え方、10個の絵を HTML に入れる理由、帯の meta）、「絵と紙の入れ物」（層の置き方、`--stay`）、「CSS の外で使う色も、トークンから取り出す」、「色は、3つの色相から作る」（10個で確かめている）、「全体の構成」
- `docs/ui.md`：雰囲気、選ぶもの（テーマの見本）、解く、トークンの節の絵のデータの場所
- 1つの絵や部品だけの理由：コードのコメント

## 確かめ方

| 受け入れ条件 | 確かめ方 |
| --- | --- |
| 「テーマ」の欄の位置・説明・名前・順番・見本 | 画像を比べるテスト（settings-default ほか） |
| 1つだけ選べる、印、押すとその場で変わる | テスト（`e2e/settings.spec.ts`） |
| 矢印キーで移り、名前と選んでいるかが読まれる | テスト（`e2e/settings.spec.ts`。role と名前とチェック） |
| 選んだことがない・知らない値は「一晩の旅」 | テスト（`e2e/theme.spec.ts`） |
| 覚えられないブラウザでもエラーにならない | テスト（`e2e/theme.spec.ts`） |
| ログインを含むすべての画面で変わる | テスト（`e2e/scene-themes.spec.ts` の画像と、`e2e/scene.spec.ts`） |
| 開いた瞬間から選んだテーマ | テスト（`e2e/theme.spec.ts`。アプリの JavaScript を止めても、選んだ絵と色だけが見える）。ほかの画面から戻ったときも、選んだ絵になる |
| 読み込み直しても、ログアウトしても変わらない | テスト（`e2e/theme.spec.ts`） |
| ほかのタブで選び直すと変わる | テスト（`e2e/theme.spec.ts`。2つのタブ） |
| 明るさとは別に選べる | テスト（`e2e/settings.spec.ts`、settings-sea-dark） |
| 緑・赤・黄とアイコンは変わらない | コードを見て確かめる（`tokens.css` のテーマの区切りが上書きするのは4つだけ） |
| 紙の上と絵の上の文字が読める | テスト（`tokens.test.ts`、`e2e/scene.spec.ts`。10個、ライトとダーク） |
| 上の帯が絵とつながって見える | テスト（`e2e/theme.spec.ts`。テーマごとの色になる）と、触って確かめる（スマホ） |
| 進み具合の見せ方がテーマごとに変わる | テスト（画像。scene-themes） |
| 12問まで・13問から・飛ばした問題 | テスト（`trail.test.ts`。祭りの夜の灯す場所も） |
| 絵が低くなっても今いる場所が見え、数が読める（3桁も） | テスト（`e2e/scene.spec.ts`） |

## タスク

- [x] 1. テーマを覚えて色を変える仕組み：`scene-theme.ts`・`<head>` のスクリプト・上の帯の meta・`tokens.css` の9つの区切り・`app-colors.ts`・Theme から Brightness への名前の変更。`localStorage` の `scene-theme` を書き換えると、紙の色と帯の色が変わったら完了（絵はまだ一晩の旅。今の基準の画像は変わらない）
- [x] 2. 絵を差し替えられる土台：`art/` の型・共通の形・層の置き方、`night` の移動、`ThemedArt`、`trail.ts` の t。まだ絵のないテーマは一晩の旅で出す。今の基準の画像が1枚も変わらずに通ったら完了
- [x] 3. もみの木の置き方（設計の「絵」）を直してから、海の旅・山の旅・雪の夜汽車の絵。`home-`・`setup-`・`solve-`・`result-` の `sea`・`mountain`・`train` の `-mobile.png`（合わせる画像も同じ名前。`-mobile` のないものは PC の幅の見本）を `e2e/scene-themes.spec.ts` で撮り、合っていたら完了
- [x] 4. 星の海・桜の川・砂漠の気球の絵。同じく `space`・`sakura`・`desert` を撮り、合っていたら完了
- [x] 5. 森のともしび・灯台の岬・祭りの夜の絵。同じく `forest`・`lighthouse`・`festival` を撮り、合っていたら完了。`all-solve-many-mobile.png` で、13問からの見せ方も合わせる。どのテーマも絵がそろうので、一晩の旅で代わりに出す仕組みを消す
- [x] 6. 解く画面の読みやすさ：`--stay`、数の後ろを弱くする、10個のテーマの明るさの差のテスト。`all-solve-scrolled-mobile.png` に合わせる。撮り直してよいのは、9つのテーマの画像だけ。全テーマのライトとダークで測って足りたら完了
- [x] 7. 設定の「テーマ」の欄。`settings-default.png`・`settings-default-mobile.png`・`settings-sea.png`・`settings-sea-dark.png` に合わせる。設定の画像（`settings-*.png`）をすべて撮り直し、`settings-sea.png`・`settings-sea-dark.png` を足したら完了
