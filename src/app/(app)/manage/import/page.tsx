import { SmallScene } from "../../small-scene";
import { ImportFlow } from "./import-flow";

export default function ImportPage() {
  return (
    <SmallScene
      title="取り込み"
      back={{ href: "/manage", label: "問題の管理へ戻る" }}
    >
      <div className="flex flex-col gap-4">
        <ImportFlow />
      </div>
    </SmallScene>
  );
}
