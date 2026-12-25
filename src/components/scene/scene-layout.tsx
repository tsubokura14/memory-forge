import type { SolveTrail } from "@/server/solve/trail";
import type { SceneName } from "./art/types";
import { ShrinkingHeader } from "./shrink";
import { ThemedArt } from "./themed-art";

// 画面の種類と、使う場面の絵。絵の大きさは src/styles/scene.css が決める。small は問題の管理・取り込み・設定
const ARTS = {
  home: "home",
  setup: "setup",
  solve: "solve",
  review: "setup",
  result: "result",
  small: "setup",
  login: "home",
} satisfies Record<string, SceneName>;

// スマホの幅で、下へ送ると絵が低くなる画面（scene.css にも同じ3つがある）。ほかの画面の絵は、上へ流れる
const SHRINKING: (keyof typeof ARTS)[] = ["home", "solve", "review"];

// 絵と紙の入れ物。スマホの幅では上に絵・下に紙、640px 以上では左に絵・右に紙。送るのはページ全体。
// 紙の丸い角は、<main> ではなく、絵の側に紙と同じ色の縁（data-scene-edge）として描き、広い幅では <header> を紙より上に重ねる。
// 絵の上から開くメニューを、紙の上に重ねるため。sticky の <header> は重なりの順をひとまとめにするので、
// 紙を絵より上に置くと、メニューだけを紙の上に出せない。
// 前提：<header> を囲む要素が、ページの下の端まで続いている（短いと、途中で上に送られて消える）
export function SceneLayout({
  scene,
  trail,
  header,
  children,
}: {
  scene: keyof typeof ARTS;
  // solve だけ。絵の道の上のしるしと今いる場所
  trail?: SolveTrail;
  // 絵の上に重ねるもの。低くなっても画面の上に残すものは sticky top-0 で囲む。
  // data-shrink="out" は低くなるときに早めに消え、"in" は入れ替わりに出る（scene.css）
  header?: React.ReactNode;
  // 紙の中身
  children: React.ReactNode;
}) {
  const Header = SHRINKING.includes(scene) ? ShrinkingHeader : "header";
  return (
    <div data-scene={scene}>
      <Header>
        <div data-scene-window>
          <ThemedArt scene={ARTS[scene]} trail={trail} />
        </div>
        {header}
        {/* header のあとに置くのは、文字の後ろの覆い（scene-veil.tsx）のぼかしを、紙の下に隠すため */}
        <div data-scene-edge />
      </Header>
      <main>
        <div className="mx-auto flex w-full max-w-page grow flex-col">
          {children}
        </div>
      </main>
    </div>
  );
}
