import { useState } from "react";
import { publicAssetUrl } from "../lib/publicAssetUrl";

export function Sticker({ src, className }: { src: string; className?: string }) {
  const [isBroken, setIsBroken] = useState(false);
  const assetSrc = publicAssetUrl(src);
  if (isBroken) {
    return <span className={className ? `${className} sticker-fallback` : "sticker-fallback"} aria-hidden="true" />;
  }
  return (
    <img
      className={className}
      src={assetSrc}
      alt=""
      draggable={false}
      onError={() => setIsBroken(true)}
    />
  );
}
