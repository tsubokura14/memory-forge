import { Icon } from "@/components/icons";

// ロゴ。hammer のアイコン（傾けない）とアプリ名を並べる（docs/ui.md の「ロゴ」）。アプリ名は画面の部品の書体の太字
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-base font-bold text-text">
      <Icon name="hammer" className="text-lg text-accent" />
      memory-forge
    </span>
  );
}
