const ROOT_BASE = "/";

/**
 * 开发时 public 资源从站点根路径读取。
 * 生产构建的 Vite base 是 /shizi-leyuan/，这里补上前缀，GitHub Pages 才能找到图片和视频。
 */
export function publicAssetUrl(assetPath: string): string {
  const base = import.meta.env.BASE_URL;
  if (base === ROOT_BASE) return assetPath;
  const relativePath = assetPath.replace(/^\//, "");
  return `${base}${relativePath}`;
}
