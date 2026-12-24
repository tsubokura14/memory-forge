import { Icon } from "@/components/icons";
import type { ManageQuestion } from "@/server/manage/list";
import { Button } from "./button";

// Manage の問題の行。押しても、問題の中身は開かない。
// 1行目に問題文の1行目（長いときは「…」で切る）、2行目に ID・Topic・すべて選ぶ（複数選択のときだけ）・正答率と解いた回数。
// 右に削除（押すと onDelete）。印の付いた問題は warning-soft の地にし、削除の左に印を外す（押すと onUnflag）を出す。
// 行は、文字を紙の中身の端にそろえたまま、左右に少しはみ出させる。スマホの幅では、地を塗る印の付いた行だけにする
export function QuestionRow({
  question,
  onDelete,
  onUnflag,
}: {
  question: ManageQuestion;
  onDelete: () => void;
  onUnflag: () => void;
}) {
  const tag = "rounded-full bg-surface px-1.5";
  return (
    <li
      className={`flex items-center gap-2 border-b border-border py-3 sm:-mx-3 sm:px-3 ${
        question.flagged ? "-mx-3 bg-warning-soft px-3" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-sm">{question.text.split("\n")[0]}</p>
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>{question.questionId}</span>
          <span className={tag}>{question.topic}</span>
          {question.type === "multiple" && (
            <span className={tag}>すべて選ぶ</span>
          )}
          <span>
            {question.accuracy === null ? "—" : `${question.accuracy}%`} ·{" "}
            {question.tries}回
          </span>
        </p>
      </div>
      {question.flagged && (
        <Button
          variant="unflag"
          size="sm"
          className="flex items-center gap-1"
          onClick={onUnflag}
        >
          <Icon name="flag" className="text-base leading-none" />
          印を外す
        </Button>
      )}
      <Button variant="deleteText" size="sm" onClick={onDelete}>
        削除
      </Button>
    </li>
  );
}
