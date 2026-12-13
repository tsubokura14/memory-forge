// docs/ui.md の「読み込み中」。一覧の行と同じ高さの枠を点滅させる
export function LoadingRows({
  testId,
  count,
  height,
}: {
  testId: string;
  count: number;
  height: "h-14" | "h-20";
}) {
  return (
    <div data-testid={testId} className="flex animate-pulse flex-col gap-2">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={`${height} rounded-md border border-border bg-surface`}
        />
      ))}
    </div>
  );
}
