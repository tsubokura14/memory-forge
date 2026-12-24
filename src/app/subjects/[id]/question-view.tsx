// 1つの問題の表示のうち、解く画面（solve-view.tsx）と見直し（review-view.tsx）で同じもの
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { Choice, type ChoiceMark } from "@/components/choice";
import { Icon } from "@/components/icons";
import { RichText } from "@/components/rich-text";
import { choiceLetter } from "@/server/import/validate";
import type { SolveQuestion } from "@/server/solve/start";

// 問題の上の行。children は右端に足すもの（解く画面の不備のボタン）
export function QuestionMeta({
  question,
  children,
}: {
  question: SolveQuestion;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted">
      <span className="rounded-sm bg-surface px-2 py-0.5">
        {question.type === "multiple" ? "すべて選ぶ" : "1つ選ぶ"}
      </span>
      <span>{question.topic}</span>
      <span>{question.questionId}</span>
      {children}
    </div>
  );
}

// 問題文・答え合わせの帯・選択肢。result が null の間は、まだ答えていない
export function QuestionBody({
  question,
  selected,
  result,
  disabled,
  onToggle,
}: {
  question: SolveQuestion;
  selected: string[];
  result: { correct: boolean; answer: string[] } | null;
  disabled: boolean;
  onToggle?: (letter: string) => void;
}) {
  const multiple = question.type === "multiple";
  return (
    <>
      <RichText html={question.textHtml} body="question" />
      {result && (
        <div className="mt-2">
          <ResultBanner correct={result.correct} answer={result.answer} />
        </div>
      )}
      <div className="mt-6 flex items-center gap-3 text-xs text-muted">
        <span>
          {multiple
            ? "当てはまるものをすべて選んでください"
            : "1つ選んでください"}
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="flex flex-col gap-2">
        {question.choicesHtml.map(({ html, hasCode }, i) => {
          const letter = choiceLetter(i);
          return (
            <Choice
              key={letter}
              letter={letter}
              html={html}
              hasCode={hasCode}
              multiple={multiple}
              selected={selected.includes(letter)}
              mark={
                result ? markOf(letter, result.answer, selected) : undefined
              }
              disabled={disabled}
              onClick={() => onToggle?.(letter)}
            />
          );
        })}
      </div>
    </>
  );
}

export function Explanation({ html }: { html: string }) {
  return (
    <section className="flex flex-col gap-2 pt-2">
      <h2 className="text-xs text-muted">解説</h2>
      <RichText html={html} body="explanation" />
    </section>
  );
}

// 答えたあとに、問題と解説のどちらを出しているか
export type View = "question" | "explanation";

export function ViewToggle({
  view,
  disabled,
  onChange,
}: {
  view: View;
  disabled?: boolean;
  onChange: (view: View) => void;
}) {
  return (
    <Button
      variant="outline"
      size="lg"
      disabled={disabled}
      onClick={() => onChange(view === "question" ? "explanation" : "question")}
    >
      {view === "question" ? "解説を見る" : "問題に戻る"}
    </Button>
  );
}

// 画面の下に固定する操作。fixed でなく sticky にして、問題が長いときも、最後の選択肢が下に隠れないようにする。
// 左右は、下を通る選択肢のフォーカスの枠まで隠す
export function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 -mx-3 mt-auto flex gap-2 bg-bg px-3 pt-3 pb-5">
      {children}
    </div>
  );
}

// 答えたあとの選択肢の見え方
function markOf(
  letter: string,
  answer: string[],
  selected: string[],
): ChoiceMark {
  const isAnswer = answer.includes(letter);
  const isSelected = selected.includes(letter);
  if (isAnswer) return isSelected ? "hit" : "missed";
  return isSelected ? "wrong" : null;
}

// 正解は success の「正解」、不正解は danger の「不正解。答えは B」（複数選択は「A, B」）
function ResultBanner({
  correct,
  answer,
}: {
  correct: boolean;
  answer: string[];
}) {
  return (
    <Banner tone={correct ? "success" : "danger"}>
      <span className="flex items-center gap-1 font-bold">
        <Icon name={correct ? "check" : "x"} className="text-base" />
        <span>{correct ? "正解" : `不正解。答えは ${answer.join(", ")}`}</span>
      </span>
    </Banner>
  );
}
