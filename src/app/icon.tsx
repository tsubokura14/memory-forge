import { appIconImage } from "@/components/app-icon";

// URL は /icon/32・/icon/192・/icon/512。32 はブラウザのタブ（地を塗らない）、192・512 はホーム画面（マニフェスト）
const SIZES = [32, 192, 512];

export function generateImageMetadata() {
  return SIZES.map((size) => ({
    id: String(size),
    size: { width: size, height: size },
    contentType: "image/png",
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const size = Number(await id);
  return size === 32
    ? appIconImage(size, { hammerRatio: 0.875, transparent: true })
    : appIconImage(size);
}
