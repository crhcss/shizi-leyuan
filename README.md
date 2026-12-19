# 识字乐园

给 5–7 岁孩子自己点着用的识字小网站。家长陪在旁边就好。

孩子可以：选一课 → 看一小段动画 → 做认字练习 → 听到鼓励、看到印章。  
这里只做识字。英语、数学、古诗标着「即将推出」，点不进去。

## 环境

- Node.js 22 或更新版本

## 安装和运行

```bash
npm install
npm run dev
```

浏览器打开 [http://127.0.0.1:43123](http://127.0.0.1:43123)。

## 本机目录和云端同步

云端仓库是 [https://github.com/crhcss/shizi-leyuan](https://github.com/crhcss/shizi-leyuan)。  
本机克隆目录是 `D:\03_work\github\shizi-leyuan`。两端都以这个 GitHub 仓库为准：云端改完要推上去，本机再拉取；本机改完要提交并推送，云端再拉取。

若本机还没有这份代码：

```bat
git clone https://github.com/crhcss/shizi-leyuan.git D:\03_work\github\shizi-leyuan
```

之后在本机目录双击 `sync.bat`，或执行：

```bat
cd /d D:\03_work\github\shizi-leyuan
git pull --ff-only
```

本机改完后：

```bat
git add .
git commit -m "说明这次改了什么"
git push origin HEAD
```

`sync.bat` 只在工作区干净时快进合并，避免覆盖未提交的本机改动。

## Windows 本机双击启动

在项目根目录双击 `start.bat`。脚本会检查 Node.js（需要 22 或更新版本），工作区干净时先从云端快进拉取，没有安装依赖时先执行 `npm install`，然后用 `npm run dev` 启动开发服务器，并在就绪后自动打开 [http://127.0.0.1:43123](http://127.0.0.1:43123)。脚本按自身所在目录定位项目，因此放在 `D:\03_work\github\shizi-leyuan` 即可。

启动失败时，窗口会停住并用中文说明原因，例如没有找到 Node.js、版本太低、依赖安装失败、43123 端口被其他程序占用。使用期间不要关闭这个窗口，关闭窗口服务就会停止。

动态视频工作台还需要本机合成环境：

- FFmpeg 和 ffprobe，放在系统 PATH，或由脚本下载到 `tools\ffmpeg\bin`
- 中文朗读模型 `models\matcha-icefall-zh-baker\model-steps-3.onnx`
- 声码器 `models\vocos.onnx`

`start.bat` 只负责启动网站，缺少这些文件时也会继续启动。需要本机合成时，再双击 `setup-local.bat`。它会下载便携版 FFmpeg 和 sherpa-onnx 的中文朗读模型，并把声码器保存成 `models\vocos.onnx`。模型和 FFmpeg 不进 Git，只留在本机。

检查课文数据和构建：

```bash
npm run check
npm run lint
npm run build
npm run preview
```

`npm run preview` 预览打包后的静态文件，地址是 [http://127.0.0.1:43124/shizi-leyuan/](http://127.0.0.1:43124/shizi-leyuan/)。  
线上地址是 [https://crhcss.github.io/shizi-leyuan/](https://crhcss.github.io/shizi-leyuan/)。推送到 `main` 后，GitHub Actions 会构建并发布到这个子路径。页面用 hash 路由，刷新不需要服务器重写。

## 四课二十个字

| 课 | 汉字 | 练习 |
| --- | --- | --- |
| 第1课 | 人 口 手 日 月 | 听音选字、看字选图 |
| 第2课 | 山 水 火 木 土 | 听音选字、看字选图 |
| 第3课 | 大 小 上 下 中 | 听音选字、看字选图 |
| 第4课 | 我 你 的 是 了 | 听音选字、看字选图 |

课文、口播、视频路径和图片路径都在 `src/content/lessons.ts`。改内容只改这一份。

## 怎么换成自己的视频

默认播放的是站内原创动画：每个字大约 8 秒，一课大约 40 秒，可以暂停。动画和口播不依赖视频文件。想改每个字停留多久，改 `SCENE_DURATION_MS`。

换成自己的短片：

1. 准备大约 30–90 秒、你有权使用的视频。不要用电视、教材或从网上抓来的片子。
2. 建议编码为 H.264 视频和 AAC 音频，这样 iPad 上的 Safari 能播。最好自带口播，画面里有大字。
3. 把文件放成下面的名字：
   - `public/videos/lesson-1.mp4`
   - `public/videos/lesson-2.mp4`
   - `public/videos/lesson-3.mp4`
   - `public/videos/lesson-4.mp4`
4. 打开 `src/content/lessons.ts`，把那一课的 `video.mode` 从 `"animation"` 改成 `"file"`。`video.src` 已经指向对应文件。
5. 重新运行 `npm run dev`。播放器仍然是大按钮，可以暂停，也可以不看完就去做练习。

如果文件不存在或浏览器播不了，这一课会自动退回内置动画，练习不受影响。

## 怎么换图片

看字选图用的是原创插图，在 `public/pictures/`。文件名和课文里的 `id` 一样，例如 `ren.svg` 是「人」。

可以整个替换同名 SVG，也可以在 `src/content/lessons.ts` 里改某个字的 `image` 路径。请使用自己画的或有权使用的图。

## 进度存在哪里

只存在这台浏览器的 `localStorage`，键名是 `shizi-leyuan-progress-v1`。刷新后还在。换浏览器、换设备，或清除网站数据后，会重新开始。不需要注册。

## 已知限制

- 朗读用浏览器的 Web Speech API（`zh-CN`）。iPad 上要先点一下页面才会出声。每个关键提示旁边都有喇叭，点一下再听。
- 有的浏览器没有中文语音。听音题可以点「拼音」，请家长照着领读。
- 「了」「的」是多音字，个别语音会读成 liǎo、dí。动画口播用了短句（例如「做完了」）帮助听清。
- 动画自动切到下一个字时再朗读，桌面浏览器一般可以；iPad 可能只允许点击触发的朗读。点喇叭即可重听当前这句。
- 默认是简笔画动画，不是实拍课。
- 进度不能多设备同步。
- 这一期没有描红、账号、英语、数学、古诗的学习内容。

界面汉字使用 [Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC)，许可证是 SIL Open Font License，全文在 `public/fonts/OFL.txt`。
