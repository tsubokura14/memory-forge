import { Icon } from "@/components/icons";

// 解く画面の絵の上の端。左に「やめる」、右にここまでの正解・不正解の数と今の問題の番号。
// 絵のしるしと今いる場所は読み上げないので、進み具合はここの数で伝える
export function SolveNav({
  progress,
  onQuit,
}: {
  // 問題の読み込み中は渡さない
  progress?: { correct: number; wrong: number; current: number; total: number };
  // 渡さないと、やめるを押せない
  onQuit?: () => void;
}) {
  return (
    <Bar>
      <BarButton icon="x" onClick={onQuit}>
        やめる
      </BarButton>
      {progress && (
        <div className="flex items-center gap-3 tabular-nums">
          <span className="flex items-center gap-0.5 text-scene-correct">
            <Icon name="check" className="text-base" />
            <span aria-label="正解の数">{progress.correct}</span>
          </span>
          <span className="flex items-center gap-0.5 text-scene-wrong">
            <Icon name="x" className="text-base" />
            <span aria-label="不正解の数">{progress.wrong}</span>
          </span>
          <span className="font-bold">
            {progress.current} / {progress.total}
          </span>
        </div>
      )}
    </Bar>
  );
}

// 見直しの絵の上の端
export function ReviewNav({ onBack }: { onBack: () => void }) {
  return (
    <Bar>
      <BarButton icon="arrow-left" onClick={onBack}>
        結果に戻る
      </BarButton>
    </Bar>
  );
}

// 絵が低くなっても残す。640〜1024px では絵が狭く、1行に入らないので、数を下の行に置く。広い幅の右の余白は、紙が絵に重なる長さ（--scene-overlap の 28px）に 18px を足したもの
function Bar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky top-0 z-20 flex items-center justify-between px-5.5 py-1.5 text-sm whitespace-nowrap text-scene-text sm:pr-11.5 sm:max-lg:flex-col sm:max-lg:items-start">
      {children}
    </div>
  );
}

function BarButton({
  icon,
  onClick,
  children,
}: {
  icon: "x" | "arrow-left";
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className="flex h-11 items-center gap-1 font-bold disabled:opacity-50"
    >
      <Icon name={icon} className="text-base" />
      {children}
    </button>
  );
}
