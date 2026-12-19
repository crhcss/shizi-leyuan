# AGENTS.md — 识字乐园

> AI 助手项目上下文文件，每次会话自动加载。只写从代码里不容易直接看出来的约定。

## 项目概述

识字乐园是给 5–7 岁孩子（幼小衔接）自己操作的识字网站，家长陪在旁边。  
闭环只有：选课、看识字动画、做认字练习、得到鼓励和印章。  
这一期只做识字。英语、数学、古诗可以显示「即将推出」，但不能进入。

云端仓库是 https://github.com/crhcss/shizi-leyuan ，默认分支 `main`。  
本机克隆目录是 `D:\03_work\github\shizi-leyuan`。两端都以 GitHub 为准：先推送，再拉取。

## 技术栈

- 框架：Vite + React 19 + TypeScript
- UI 库：无组件库，样式在 `src/styles.css`
- 数据库/后端：无。进度只写 `localStorage`
- 构建工具：Vite
- 测试框架：`scripts/check-content.mjs`（用 Vite 加载课文并断言）
- 部署环境：GitHub Pages，https://crhcss.github.io/shizi-leyuan/ 。推送到 `main` 后由 `.github/workflows/pages.yml` 发布。`npm run build` 产出 `dist/`，Vite base 为 `/shizi-leyuan/`

## 常用命令

| 操作 | 命令 | 说明 |
| --- | --- | --- |
| 启动开发服务器 | `npm run dev` | http://127.0.0.1:43123 |
| Windows 本机启动 | 双击 `start.bat` | 检查 Node、必要时安装依赖、启动开发服务器 |
| 准备本机合成环境 | 双击 `setup-local.bat` | 下载 FFmpeg 和中文朗读模型。网站启动不依赖这一步 |
| 与云端同步 | 双击 `sync.bat` | 工作区干净时从 GitHub 快进拉取 |
| 构建生产包 | `npm run build` | 先检查课文，再类型检查和打包 |
| 预览生产包 | `npm run preview` | http://127.0.0.1:43124/shizi-leyuan/ |
| 运行测试 | `npm run check` | 20 字、练习、路由、进度解析 |
| 代码检查 | `npm run lint` | oxlint |

`start.bat` 只负责把网站跑起来。缺少 FFmpeg、`models\matcha-icefall-zh-baker\model-steps-3.onnx` 或 `models\vocos.onnx` 时，仍然继续启动。这些文件不进 Git。

## 项目结构

- `src/content/lessons.ts`：唯一内容配置。文案、课文、口播、视频路径、图片路径都在这里。
- `src/pages/`：首页、看动画、练习、完成、家长页。
- `src/components/`：按钮条、播放器、选项、印章和彩纸。
- `src/lib/`：语音、音效、进度、出题、hash 路由。
- `public/pictures/`：20 张原创 SVG，看字选图和动画共用。
- `public/videos/`：自备 mp4 放这里。默认不放视频文件。
- `public/fonts/`：子集后的 Noto Sans SC 和 OFL 许可证。
- `start.bat` / `sync.bat` / `setup-local.bat`：Windows 本机启动、同步和可选合成环境。使用 CRLF。

## 开发约定

### 文件与命名

- 面向孩子的文案只用简体中文，写在 `SITE` 或课文字段里，不要散落在组件里。
- 汉字 id 用拼音：`ren`、`kou`。图片默认是 `/pictures/{id}.svg`。
- 布尔状态用 `is` / `has` / `should`。常量用全大写。

### 代码风格

- 组件只负责把配置画出来。出题、计星、读写进度放在 `src/lib`。
- 关键按钮都要能点，不要做只能悬停才出现的操作。触控目标尽量不小于 64px。
- 朗读必须能在点击事件里调用。iPad Safari 会拦住没有手势的 `speechSynthesis`。

### 重要模式

- 路由是 hash：`#/lesson/1`、`#/lesson/1/practice`、`#/lesson/1/done`、`#/parent`。静态托管不用改写 URL。
- 开发服务器端口固定 43123，预览端口固定 43124，都被 `strictPort` 锁住。
- 视频 `mode: "animation"` 走内置动画。`mode: "file"` 才使用 `<video>`。文件失败要退回动画。
- 看动画不是做练习的前置条件。练习按钮一直在。
- 答错留在原题，可以再点。答对后点「下一个」，在这次点击里朗读下一题。
- 进度键名 `shizi-leyuan-progress-v1`。完成一课至少 1 颗星，一次答对多才到 2 或 3 颗。

## 核心模块速查

| 模块 | 路径 | 说明 |
| --- | --- | --- |
| 课文配置 | `src/content/lessons.ts` | 4 课 20 字、即将推出、文案 |
| 出题 | `src/lib/exercises.ts` | 听音选字 + 看字选图，选项顺序固定 |
| 进度 | `src/lib/progress.ts` | localStorage 读写和计星 |
| 语音 | `src/lib/speech.ts` | zh-CN，喇叭重听 |
| 播放器 | `src/components/LessonPlayer.tsx` | 可暂停的动画或 mp4 |
| 练习 | `src/lib/usePracticeSession.ts` | 对错、重试、结束存档 |

## 重要文件

- `src/content/lessons.ts`：替换课文、视频、图片的入口。
- `public/pictures/*.svg`：每个字一张原创图。
- `public/videos/lesson-1.mp4` 到 `lesson-4.mp4`：换成真视频时使用的文件名。
- `README.md`：安装、运行、本机同步，以及替换视频和图片的步骤。
- `start.bat`：Windows 本机双击启动网站。
- `sync.bat`：本机目录与 GitHub 仓库同步。有未提交改动时不拉取。
- `setup-local.bat`：下载 FFmpeg、ffprobe 和 `models` 里的中文朗读模型。

## 禁止事项

- 不要把英语、数学、古诗做成可以进入的课。
- 不要加注册、登录、多设备同步、排行榜、支付、描红、社交。
- 不要把视频地址或汉字写死在各个组件里。
- 不要使用没版权的视频、教材扫描件或网上抓取的插图。
- 不要依赖悬停才看得到的按钮。
- 不要让 `start.bat` 因为缺少 FFmpeg 或朗读模型而拒绝启动网站。

## 验收时要走的路径

1. 首页点第 1 课，不看完动画就去做练习。
2. 故意点错，确认还能再选；点对后能进入下一题。
3. 做完看到星星和印章。刷新后首页仍显示已认识的字。
4. 点「英语 / 数学 / 古诗」，地址不能变成一课。
5. 用窄屏（约 768 宽）和桌面宽屏各看一次。
6. 点喇叭，确认会调用中文朗读；听音题答错两次或点「拼音」后能看到拼音。
7. Windows 本机双击 `start.bat`，确认能打开 http://127.0.0.1:43123 。

## 替换内容时不要漏

- 换视频只改 `video.mode` 和 `public/videos` 里的 mp4，不要改播放器组件。
- 换图片保持一个字一张图，动画和看字选图读同一个 `image`。
- 增减汉字后跑 `npm run check`。少于 20 个常用字、或即将推出变成可进入的课，检查会失败。

## 本机和云端同步

1. 云端改完后推到 GitHub。
2. 本机在 `D:\03_work\github\shizi-leyuan` 运行 `sync.bat`，或 `git pull --ff-only`。
3. 本机改完后提交并 `git push origin HEAD`。
4. 工作区有未提交改动时，不要强行覆盖。
