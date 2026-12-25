// 絵の上の文字の後ろだけ、絵を弱くする覆い。文字を囲む relative isolate の要素の中に置く。
// 濃さは、テーマと画面ごとに scene.css が決める（docs/design.md の「絵と紙の入れ物」）
export function SceneVeil({
  part,
}: {
  // 解く画面だけ。やめる・正解と不正解の数・問題の番号で、別の濃さにする
  part?: "quit" | "counts" | "number";
}) {
  return <span aria-hidden data-scene-veil={part ?? ""} />;
}
