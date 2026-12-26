"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { useBackGuard } from "@/components/back-guard";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
import type { ManageQuestion } from "@/server/manage/list";
import type { Saved } from "@/server/manage/selection";
import {
  deleteQuestionAction,
  deleteSubjectAction,
  deleteTopicAction,
} from "./actions";

// 確認のダイアログを開いている、消すもの
export type Deleting =
  | { kind: "subject"; name: string; topicCount: number; count: number }
  | { kind: "topic"; topic: string; count: number }
  | { kind: "question"; question: ManageQuestion };

// 削除の確認。deleting が null の間は閉じている。current は今の選び方で、消したあとに出す選び方を決めるのに使う。
// やめたときと、消し終わったときに onClose を呼ぶ
export function DeleteDialog({
  deleting,
  current,
  onClose,
}: {
  deleting: Deleting | null;
  current: Saved;
  onClose: () => void;
}) {
  // 消している間（返事が来て、組み立て直した一覧が出るまで）は、やめると削除するを押せず、Esc でも外側を押しても閉じない
  const [pending, startDelete] = useTransition();
  // 「削除できませんでした。」の帯。閉じたときと、もう一度削除するを押したときに消す
  const [failed, setFailed] = useState(false);

  function close() {
    if (pending) return;
    setFailed(false);
    onClose();
  }
  useBackGuard(deleting !== null, close);

  function confirm() {
    if (!deleting) return;
    const target = deleting;
    setFailed(false);
    startDelete(async () => {
      try {
        if (target.kind === "subject") {
          await deleteSubjectAction(current.subjectId);
        } else if (target.kind === "topic") {
          await deleteTopicAction(
            current.subjectId,
            target.topic,
            current.flagged,
          );
        } else {
          await deleteQuestionAction(target.question.id, current);
        }
        // 組み立て直した一覧と一緒に閉じる
        startDelete(onClose);
      } catch (error) {
        unstable_rethrow(error);
        setFailed(true);
      }
    });
  }

  return (
    <Dialog
      open={deleting !== null}
      title={deleting ? titleOf(deleting) : ""}
      lead={
        deleting?.kind === "question" && (
          // 長いときは折り返して全部出す（どの問題を消すのか確かめられるように）
          <p className="wrap-break-word">
            {deleting.question.text.split("\n")[0]}
          </p>
        )
      }
      description={deleting ? descriptionOf(deleting) : ""}
      onCancel={close}
      actions={
        <>
          <Button variant="outline" disabled={pending} onClick={close}>
            やめる
          </Button>
          <Button variant="destructive" disabled={pending} onClick={confirm}>
            削除する
          </Button>
        </>
      }
    >
      {failed && <Banner>削除できませんでした。</Banner>}
    </Dialog>
  );
}

function titleOf(deleting: Deleting) {
  if (deleting.kind === "question") return "この問題を削除しますか？";
  const name = deleting.kind === "topic" ? deleting.topic : deleting.name;
  return `「${name}」を削除しますか？`;
}

function descriptionOf(deleting: Deleting) {
  const end = "元に戻せません。";
  if (deleting.kind === "question") {
    return `この問題の記録も削除します。${end}`;
  }
  if (deleting.kind === "topic") {
    return `${deleting.count}問と、その記録を削除します。${end}`;
  }
  return `${deleting.topicCount} の Topic と ${deleting.count} 問、その記録を削除します。${end}`;
}
