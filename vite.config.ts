import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** GitHub Pages 项目站点路径。开发服务器仍从根路径打开。 */
const PAGES_BASE = "/shizi-leyuan/";
const PUBLIC_FONT_URL = 'url("/fonts/';

export default defineConfig(({ command, isPreview }) => ({
  base: pagesBaseFor(command, isPreview),
  plugins: [react(), prefixPublicFontUrl()],
  server: {
    host: "0.0.0.0",
    port: 43123,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 43124,
    strictPort: true,
  },
}));

function pagesBaseFor(command: "build" | "serve", isPreview: boolean | undefined): string {
  if (command === "build" || isPreview) return PAGES_BASE;
  return "/";
}

/** 样式里的 public 字体是根路径，打包时要带上 Pages 子路径。 */
function prefixPublicFontUrl(): Plugin {
  const pagesFontUrl = `url("${PAGES_BASE}fonts/`;
  return {
    name: "prefix-public-font-url",
    apply: "build",
    transform(code, id) {
      if (!id.split("?")[0].endsWith(".css")) return undefined;
      if (!code.includes(PUBLIC_FONT_URL)) return undefined;
      return code.replaceAll(PUBLIC_FONT_URL, pagesFontUrl);
    },
  };
}
