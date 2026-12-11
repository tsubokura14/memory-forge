# ホーム画面に追加して、アプリのように全画面で開ける（#148）

## なぜ

スマホではすきま時間に解く。今はブラウザを開いて memory-forge を探すか、ホーム画面に追加してもブラウザのアドレスバーの付いたまま開く。ホーム画面のアイコンから、アドレスバーのない全画面で、アプリのようにすぐ開きたい（PWA）。

## 影響する今の仕様

- 新規：`docs/specs/home-screen-app.md`（ホーム画面に追加したときの名前・アイコン・開き方）
- `docs/specs/sign-in.md` の「ログインしていないとき」：ログインしていなくても読めるもの（アイコンなど）を足す

## 使う場面

1. iPhone の Safari で memory-forge を開き、共有から「ホーム画面に追加」を選ぶ。名前「memory-forge」とアプリのアイコンが出るので、そのまま追加する。ホーム画面のアイコンを押すと、アドレスバーのない全画面で開く。初めて開いたときは Login が出るので、Google でログインすると、ホーム画面から開いたアプリの中のまま Home に移る
2. 電車の中で、ホーム画面のアイコンから開き、Home の「続きから」の「解きはじめる」から10問解く。Result の「ホームへ戻る」で Home に戻る。ブラウザの戻るボタンはないが、画面の中のリンクとボタンだけで行き来できる
3. Settings でテーマを dark にしている人が、ホーム画面のアイコンから開くと、画面のいちばん上（時刻や電池が出る帯）も、画面の地と同じ暗い色で出る

## 受け入れ条件

- スマホのブラウザ（iPhone の Safari、Android の Chrome）から、ホーム画面に追加できる。追加するときと、ホーム画面に出る名前は「memory-forge」
- ホーム画面に、memory-forge のアイコンが出る（決まっていないこと 1、「画面」）。ブラウザのタブにも、hammer のアイコンが出る（地を塗らない作り。「画面」）
- ホーム画面のアイコンから開くと、アドレスバーのない全画面で、Home が開く
  - ログインしていなければ Login が出る。Login から Google でログインすると、ホーム画面から開いたアプリの中のまま Home に移る（ブラウザに移ったままにならない）
  - 紐づけていない Google アカウントを選んだときなど、Login の帯の出方は今と同じ
- Android でホーム画面から開いたとき、開いた直後の画面と、画面のいちばん下の帯（ジェスチャーの横線が出るところ）は、ダークの地の色。ライトのときも変わらない（AIが決めたこと）
- ホーム画面から開いたアプリの中で、今あるすべての画面を、画面の中のリンクとボタンだけで行き来できる（ブラウザの戻るボタンがなくても、行き止まりの画面がない）
- 画面のいちばん上の帯（時刻や電池が出るところ）の色は、そのときのテーマ（light・dark、system なら OS の設定）の地の色に合わせる。Settings でテーマを変えたら、その場で合わせ直す
- Import の下の、GitHub のドキュメントへのリンクを押すと、アプリの外（ブラウザ）で開く。アプリに戻ると、Import の画面のまま
- アイコンと、ホーム画面に追加するための情報（名前・色・アイコン）は、ログインしていなくても読める（決まっていないこと 3）。ほかの画面は、今と同じくログインしていないと Login に移る
- 電波がないときにホーム画面から開くと、ブラウザが出す「つながらない」の表示になる（アプリの画面は出さない。オフラインは作らない）
- PC のブラウザ（Chrome）で開いても、今と同じに使える（タブのアイコンが付くこと以外は変わらない）

## 画面

今ある画面のレイアウト・文言は変えない。新しく決める見た目は、ホーム画面に出るアイコンだけ。

### ホーム画面のアイコン（app-icon）

| 状態 | 表示 | スクリーンショット |
| --- | --- | --- |
| 明るい壁紙のホーム画面 | ダークの bg（黒系）の地の中央に、ダークの accent（明るい江戸紫）の hammer の線 | ![](2026-12-12-add-home-screen-app/app-icon-home-light.png) |
| 暗い壁紙のホーム画面 | 同じアイコン（ライト・ダークで変えない） | ![](2026-12-12-add-home-screen-app/app-icon-home-dark.png) |
| ブラウザのタブ（16px・32px） | 地を塗らず（透明）、ライトの accent（江戸紫）の hammer の線だけ | ![](2026-12-12-add-home-screen-app/app-icon-tab.png) |

- md-leaf のアイコン（黒系の地の中央に、ダークの accent の若葉の線）と同じ作りにし、若葉を hammer に、色を memory-forge のトークンに置き換える
  - シリーズのアプリとして、ホーム画面で並べたときに同じ作りに見えるようにするため
- 形は、ロゴと同じ hammer のアイコン（`docs/ui.md` の「ロゴ」。線の太さ 2・線の端と角は丸）。文字（アプリ名）は入れない（ホーム画面ではアイコンの下に名前が出るため）
- ホーム画面のアイコンは、四角の全面を地の色で塗り、hammer をアイコンの幅の半分の大きさで真ん中に置く。hammer の形は方眼の中で少し右下に寄っているので、見た目で真ん中に来るように置く
  - 端末が角の丸い四角や丸に切り抜いても、hammer が切れないようにするため（Android は真ん中の直径 80% を残す）
- ブラウザのタブは、地を塗らず、hammer を枠いっぱいに近い大きさ（87.5%）で描く
  - タブの地はライトにもダークにもなるので、どちらでも見える中ほどの明るさのライトの accent にする。小さいので、hammer を大きくして見やすくする

## やらないこと

- 電波がなくても解ける作り（オフライン）。使ってみてから要るかを決める
- ストアで配るスマホアプリ（`docs/overview.md` の「やらないこと」）
- 通知
- ホーム画面に追加するよう、アプリの画面から勧める表示（ボタンや帯）
- 今ある画面のレイアウトや文言の変更

## 先に要る機能

- なし

## 決まっていないこと

- [x] 1. アイコンの見た目は？（推す答え：A。プロトタイプで A と B を並べて選ぶ） → A・B のどちらでもなく、md-leaf と同じ作り：黒系（ダークの bg）の地の中央に、ダークの accent（江戸紫）の hammer の線。ブラウザのタブは、地を塗らずライトの accent の線だけ（「画面」）
  - A. 江戸紫（accent）の地に、白（on-accent）の hammer：ホーム画面のほかのアイコンの中で見つけやすく、小さくても形がつぶれない。ロゴ（生成りの地に江戸紫）と色が逆になる
  - B. 生成り（bg）の地に、江戸紫の hammer：ロゴ・画面と同じ色。明るい壁紙や白いアイコンの中では埋もれやすい
- [x] 2. ホーム画面に出る名前は？（推す答え：「memory-forge」。ロゴ・上のバーと同じ名前で、12文字なので多くの端末で切れずに出る） → 「memory-forge」
  - 比べた案：短い名前（「Forge」など）は切れる心配がないが、アプリの名前と違う名前が出る
- [x] 3. アイコンとホーム画面に追加するための情報（アプリの名前・色・アイコン）を、ログインしていなくても読めるようにしてよい？（推す答え：よい。中身はアプリの名前と色とアイコンだけで、問題や記録は入らない。今はすべてを Login に移しているので、読めないとホーム画面に追加したときに名前とアイコンが出ない） → よい
  - `docs/design.md` の「ログインの確かめ」（ログインしていなくても開けるのは `/login` だけ）に、例外を足すことになる
- [x] 4. iPhone のホーム画面から開いたアプリの中で、Manage の「書き出す」でファイルを保存できなかったら、どうする？（推す答え：この Issue では直さない。書き出しと問題づくりは PC で行う前提なので、確かめた結果を仕様に書き、要るなら別の Issue にする） → この Issue では直さない。確かめた結果を書き、要るなら別の Issue にする
  - 比べた案：この Issue で直す（iPhone で保存できるようにする作りを調べて足す。範囲が広がる）

## 技術の確認表

| 項目 | 当てはまるもの | 決めた人 |
| --- | --- | --- |
| 保存するデータ | なし | AI |
| 外部サービス | なし | AI |
| 認証・権限 | アイコンとホーム画面に追加するための情報を、ログインしていなくても読めるようにする（決まっていないこと 3）。ほかは変えない | 人 |
| 費用 | なし（ストアに出さないので、登録の費用もない） | AI |
| 個人情報 | なし（読めるようにするのは、アプリの名前・色・アイコンだけ） | AI |
| デプロイの環境 | なし（環境変数・ビルドの仕方は変わらない。ビルドで作るファイルが増えるだけ） | AI |
| 新しいライブラリ | なし（Next.js の、ホーム画面に追加するための情報とアイコンを作る仕組みを使う） | AI |
| 取り消せない操作 | なし | AI |
| 共通の部品・トークン | トークンの値は変えない。すべての画面に、上の帯の色を付ける処理を足す（テーマの処理と同じ場所） | AI |
| `docs/design.md` の決まり | 「ログインの確かめ」に、ログインしていなくても読めるものを足す（決まっていないこと 3）。「テーマ」に、上の帯の色も合わせることを足す | 人 |

## 調べたこと

- シリーズの md-leaf は、同じ機能をもう作っている（`md-leaf` のリポジトリの `docs/specs/home-screen.md`、`src/app/manifest.ts`・`icon.tsx`・`apple-icon.tsx`、`src/components/app-icon.tsx`）。アイコンの作り、開いた直後と Android の下の帯の色、ログインしていなくても読めるものの決め方は、それに合わせた
- 今は、ホーム画面に追加するための情報（manifest）も、アイコン（ブラウザのタブのものを含む）もない
- `src/proxy.ts` は、`/_next/`・`favicon.ico`・`/api/auth/` 以外のすべてを、ログインしていなければ Login に移す。ホーム画面に追加するための情報とアイコンも、今のままでは Login に移されて読めない
- iPhone では、ホーム画面から開いたアプリの cookie は Safari と分かれる。そのため、ホーム画面から初めて開いたときは、Safari でログインしていてももう一度ログインが要る（使う場面 1）
- Manage の書き出しは、ブラウザの中でファイルを作って保存させている（`src/app/(app)/manage/manage-view.tsx` の `download`）。iPhone のホーム画面から開いたアプリでは、この保存の仕方が効かないことがある（決まっていないこと 4）

---

## 設計

Next.js の、ホーム画面に追加するための情報とアイコンを作る仕組み（`app/manifest.ts`・`app/icon.tsx`・`app/apple-icon.tsx`・`metadata.appleWebApp`）を使う。md-leaf と同じ作り。データベースの変更はない。

### 色をトークンから取り出す

- マニフェスト・アイコンの画像・上の帯の色（`<meta name="theme-color">`）は CSS の `var()` を使えないので、色の値が要る。値を TS に書き写さず、ビルドのときに `next.config.ts` が `src/styles/tokens.css` を読み、取り出した色（ライトの bg・accent、ダークの bg・accent）を環境変数 `APP_COLORS`（JSON）として埋め込む
  - 取り出す関数（CSS の文字列を受け取る、データベースを使わない関数）：`src/server/app-colors.ts` の `extractAppColors`。ライトは `@theme { ... }` の `--color-bg`・`--color-accent`、ダークは `[data-theme="dark"] { ... }` の同じ名前。見つからなければ例外を投げて、ビルドを止める（違う色のまま出さないため）
  - 読む関数：同じファイルの `readAppColors()`（`process.env.APP_COLORS` を読む。ないときは例外）
  - `next.config.ts` は、設定を返す関数にして、`readFile` で `tokens.css` を読み、`env.APP_COLORS` に入れる。読み込みは拡張子付きの相対パス（`./src/server/app-colors.ts`）
  - 理由と前提は `docs/design.md` に書く（「どこでも守る決まり」に「CSS の外で使う色も、トークンから取り出す」を足す。前提：`tokens.css` の書き方が今のまま）

### 上の帯の色（テーマ）

- `src/components/theme.ts` の `<head>` のスクリプト（`themeScript`）が、`<meta name="theme-color">` を `<head>` に作り、`<html>` の `data-theme` を `MutationObserver` で見張って、変わるたびに `content` をライト・ダークの bg に書き換える。開いたとき・OS の設定が変わったとき・Settings で選んだとき（`setTheme`）のどれも `data-theme` の付け直しを通るので、1か所で済む
  - `themeScript` は、色を受け取る関数（`themeScript(colors)` か、`layout.tsx` で色を渡して作る形）にする。`applyTheme` の中で外の変数を使わない決まりは今のまま（色は引数で渡す）
  - Next.js の `viewport.themeColor` は使わない（OS の設定にしか合わせられず、Settings で選んだものに合わせられない。React が出す `<meta>` を書き換えると、画面を移ったときに React に戻されうる）。理由はコメントに書く
- `docs/design.md` の「テーマ」に、上の帯の色も同じスクリプトが合わせることを足す

### アイコン

- `src/components/app-icon.tsx`：`appIconImage(size, { hammerRatio = 0.5, transparent = false })` が `next/og` の `ImageResponse` を返す
  - 地あり：四角の全面をダークの bg で塗り、ダークの accent の hammer の線（線の太さ 2、端と角は丸）を、幅 `size * 0.5` で置く
  - 透明（タブ）：地を塗らず、ライトの accent の hammer を `size * 0.875` で置く
  - hammer の形は `src/components/icons.tsx` の `hammer` と同じパスを使う（形を1か所にするため。`icons.tsx` から path の文字列を export する。JSX の `SHAPES` はそのパスから作る）
  - 見た目で真ん中に来るように、hammer の線（線の太さを含む）の外枠の中心が、24×24 の方眼の中心に来るように `viewBox` をずらす。ずらす量は、パスから外枠を測って決め、コメントに外枠の値を書く
- `src/app/icon.tsx`：`generateImageMetadata` で id `32`・`192`・`512` の3つ（URL は `/icon/32`・`/icon/192`・`/icon/512`）。32 は透明のタブのアイコン、192・512 は地ありのホーム画面のアイコン
- `src/app/apple-icon.tsx`：180×180 の地ありのアイコン（iPhone はマニフェストではなくこれを使う。URL は `/apple-icon`）

### ホーム画面に追加するための情報と、全画面で開く設定

- `src/app/manifest.ts`（URL は `/manifest.webmanifest`）：`name`・`short_name` は「memory-forge」、`start_url`・`scope` は `/`、`display` は `standalone`、`background_color`・`theme_color` はダークの bg、`icons` は `/icon/192`・`/icon/512`（`any`）と `/icon/512`（`maskable`）。`orientation` は書かない（AIが決めたこと）
- `src/app/layout.tsx` の `metadata` に `appleWebApp: { capable: true, title: "memory-forge", statusBarStyle: "default" }`（iPhone の Safari が全画面で開くために読む）。`viewport-fit=cover` は付けない（付けると上のバーが時刻や電池の部分の下にもぐる）。`statusBarStyle` は `default`（`black-translucent` は本文が下にもぐり、時刻の文字がいつも白になる）。理由はコメントに書く
- オフラインは作らないので、service worker は置かない

### ログインしていなくても読めるもの

- `src/proxy.ts` の `matcher` から、`/manifest.webmanifest`・`/icon/32`・`/icon/192`・`/icon/512`・`/apple-icon` を外す。決まった URL だけを外す（`$` で終わりを決め、その下や似た URL は守ったまま）
  - ブラウザはこれらを cookie を付けずに読むので、Login に移すと、ホーム画面に追加したときに名前とアイコンが出ない
- `docs/design.md` の「ログインの確かめ」に、ログインしていなくても読めるもの（上の URL。中身はアプリの名前・色・アイコンだけ）を足す

### 今の仕様

- 新規：`docs/specs/home-screen-app.md`（追加する・ホーム画面から開く・アイコン。アイコンの基準の画像は `docs/specs/screens/app-icon-home.png`・`app-icon-tab.png`）
- `docs/specs/sign-in.md` の「ログインしていないとき」に、ログインしていなくても読めるものを足す

## AIが決めたこと

- 色の値をビルドのときにトークンから取り出して埋め込む（md-leaf と同じ）。比べた案：値を TS に書き写す（トークンを変えたときにずれる）／サーバーで開くたびに `tokens.css` を読む（Vercel でファイルを関数に含める設定が要る）
- 取り出す関数は `src/server/app-colors.ts` に置く（決まりは `src/server/` に置く決まりのため。md-leaf は `src/lib/`）
- Next.js の既定の 404（ない Subject の URL を開いたときなど）は、「今あるすべての画面」に含めない。そこから戻るリンクはないが、作るなら新しい画面になるので、この Issue では作らない（PR で確かめてもらう）
- アイコンの画像は、画面の画像と同じく、Docker の中で撮った基準の画像と比べる（`docs/specs/screens/app-icon-home.png` は `/icon/512`、`app-icon-tab.png` は `/icon/32`）

- 開いたときの最初の画面は Home（`/`）。ログインしていなければ、今と同じく Login に移る
- 画面の向きは固定しない（PC でも使い、スマホを横にしたときも今の画面が崩れないため）
- 画面のいちばん上の帯の色は、テーマの地（bg）に合わせる（`docs/ui.md` の上のバーの地が bg のため。帯とバーがつながって見える）
- ホーム画面から開いた直後に一瞬出る地の色と、Android の画面のいちばん下の帯（ジェスチャーの横線が出るところ）の色は、ダークの地（bg）にする。ホーム画面に追加するための情報には色を1つしか書けず、選んだテーマはまだ読めないため。md-leaf と同じ（ダークで帯が目立たないほうを選び、ライトのときは帯が黒く見えるのを受け入れる）。アイコンの地とも同じ色になる
- ブラウザのタブにも hammer のアイコンを付ける（今はタブのアイコンがなく、作る仕組みが同じため。地を塗らない作りは「画面」）
- 画像の中の壁紙・ほかのアプリ・ブラウザの枠は、アイコンを見せるための端末の見本で、作るものではない

## 確かめ方

| 受け入れ条件 | 確かめ方 |
| --- | --- |
| ホーム画面に追加でき、名前は「memory-forge」 | テスト（`e2e/home-screen-app.spec.ts`：ログインせずにマニフェストを読み、`name`・`short_name` を見る。Login の `<head>` に iPhone 用の全画面の印とタイトル「memory-forge」がある）。実機での追加は触って確かめる |
| ホーム画面とタブに hammer のアイコンが出る | テスト（アイコンの画像を基準の画像と比べる。`/icon/32` が Login の `<head>` の `link rel="icon"` から指されている。マニフェストのアイコンがすべて PNG で読める）。実機のホーム画面は触って確かめる |
| ホーム画面から開くと全画面で Home。ログインしていなければ Login、Google でログインするとアプリの中のまま Home | テスト（マニフェストの `display`・`start_url`・`scope`）。Login → Google → Home がアプリの中のままかは、触って確かめる（iPhone・Android の実機） |
| Android の開いた直後と下の帯はダークの地 | テスト（マニフェストの `background_color`・`theme_color` がダークの bg） |
| 画面の中のリンクとボタンだけで、行き止まりなく行き来できる | 触って確かめる（実機のホーム画面から開き、Home・Setup・Solve・Result・Manage・Import・Settings・Login を行き来する） |
| 上の帯の色は、そのときのテーマの地。Settings で変えるとその場で合わせ直す | テスト（`e2e/theme.spec.ts`：OS の設定に合わせた bg になり、OS を変えると変わる。Settings でダーク・ライトを選ぶと変わり、画面を移ってもそのまま） |
| Import の GitHub のリンクはアプリの外で開き、戻ると Import のまま | 触って確かめる（今のリンクは `target="_blank"`。実機で確かめる） |
| アイコンと情報はログインしていなくても読める。ほかは Login に移る | テスト（ログインせずに `/manifest.webmanifest`・`/icon/32`・`/icon/192`・`/icon/512`・`/apple-icon` が 200。似た URL（`/manifest.json`・`/icon/192/x`・`/apple-icon-x` など）は Login に移る） |
| 電波がないときは、ブラウザの「つながらない」表示 | コードを見て確かめる（service worker を置いていない） |
| PC の Chrome でも今と同じ | 画像を比べるテスト（今ある画面の基準の画像が変わらない）。タブのアイコンは触って確かめる |
| 色をトークンから取り出す | テスト（`src/server/app-colors.test.ts`：ライト・ダークの bg・accent を取り出す。見つからなければ例外） |

## タスク

- [x] 上の帯の色をテーマの地に合わせる（`src/server/app-colors.ts` とそのテスト、`next.config.ts` の埋め込み、`src/components/theme.ts`・`src/app/layout.tsx` の theme-color、`e2e/theme.spec.ts`、`docs/design.md` の「テーマ」と「CSS の外で使う色も、トークンから取り出す」）ができたら完了
- [x] アイコン（タブとホーム画面）を、ログインしていなくても読める形で出す（`src/components/app-icon.tsx`・`src/app/icon.tsx`・`src/app/apple-icon.tsx`、`src/proxy.ts` の `matcher` のアイコンの分、`e2e/home-screen-app.spec.ts` のアイコンのテストと基準の画像 `docs/specs/screens/app-icon-home.png`・`app-icon-tab.png`）ができたら完了。合わせるスクリーンショット：`app-icon-home-light.png`・`app-icon-home-dark.png`・`app-icon-tab.png`
- [ ] ホーム画面に追加するための情報と全画面で開く設定（`src/app/manifest.ts`、`src/app/layout.tsx` の `appleWebApp`、`src/proxy.ts` の `matcher` のマニフェストの分、`e2e/home-screen-app.spec.ts` のマニフェストのテスト、`docs/specs/home-screen-app.md`・`docs/specs/sign-in.md`・`docs/design.md` の「ログインの確かめ」）ができたら完了
