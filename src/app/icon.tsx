import { appIconImage } from "@/components/app-icon";

// URL は /icon/32・/icon/192・/icon/512。32 はブラウザのタブ（角を丸くし、絵を大きくする）、192・512 はホーム画面（マニフェスト）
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
  return appIconImage(size, { tab: size === 32 });
}
