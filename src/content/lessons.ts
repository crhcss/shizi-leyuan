/**
 * 全站文案、课文、视频路径和插图路径只放在这里。
 * 界面只读取这份配置，替换课文时不用改组件。
 */

const CHARACTERS_PER_LESSON = 5;
const REQUIRED_LESSON_COUNT = 4;
const MIN_CHARACTER_TOTAL = 20;

export const SCENE_DURATION_MS = 8000;

export interface CharacterContent {
  id: string;
  char: string;
  pinyin: string;
  /** 听音题只朗读这个字，避免整句把答案说破。 */
  pronounce: string;
  videoSpeech: string;
  caption: string;
  image: string;
}

export interface LessonVideo {
  /** animation：内置动画口播。file：播放 src 指向的 mp4。 */
  mode: "animation" | "file";
  src: string;
  sceneDurationMs: number;
}

export interface LessonContent {
  id: string;
  number: number;
  title: string;
  theme: string;
  badgeColor: string;
  stageColor: string;
  introSpeech: string;
  rewardSpeech: string;
  rewardName: string;
  video: LessonVideo;
  characters: CharacterContent[];
}

export interface ComingSoonSubject {
  id: string;
  title: string;
  badge: string;
}

export const SITE = {
  name: "识字乐园",
  homeSpeech: "点一课，开始认字",
  homeBubble: "点一课，开始认字",
  learnedPrefix: "已认识",
  learnedSuffix: "个字",
  learnedMark: "认识了",
  parentLink: "给家长",
  comingSoonHeading: "即将推出",
  backLabel: "返回",
  playLabel: "播放",
  pauseLabel: "暂停",
  replayLabel: "再看一遍",
  seekLabel: "播放进度",
  practiceLabel: "去做练习",
  practiceHint: "可以现在就做练习",
  listenTitle: "听音选字",
  pictureTitle: "看字选图",
  listenHint: "听一听，点这个字",
  pictureHint: "看大字，点图片",
  listenSpeechLead: "听一听",
  pictureSpeech: "看大字，点图片",
  pictureRoundLead: "接下来看图",
  speakerLabel: "再听一次",
  pinyinHelp: "拼音",
  correctSpeech: "对啦",
  wrongSpeech: "再试一次",
  nextLabel: "下一个",
  rewardTitle: "太棒了",
  nextLessonLabel: "下一课",
  retryLabel: "再练一次",
  homeLabel: "回首页",
  startLabel: "开始",
  continueLabel: "继续",
  allDoneSpeech: "太棒了！四课都学完了",
  allDoneText: "四课都学完了",
  parentTitle: "给家长看",
  parentOk: "我知道了",
  parentSpeech: "请家长陪着孩子一起学习",
  parentParagraphs: [
    "请陪着孩子一起用。",
    "这里只学识字。孩子选一课，看一小段动画，再点一点认字。",
    "不需要注册。学过的进度保存在这台设备的浏览器里。",
    "看错了可以再试。请多鼓励。每次学一课就好。",
    "换浏览器或清除网站数据后，进度会重新开始。",
  ],
  errorText: "页面没打开，请再试一次",
  reloadLabel: "重新打开",
  videoLoading: "动画准备中",
} as const;

function character(
  id: string,
  char: string,
  pinyin: string,
  caption: string,
  videoSpeech: string,
  image = `/pictures/${id}.svg`,
): CharacterContent {
  return { id, char, pinyin, pronounce: char, caption, videoSpeech, image };
}

function videoFile(lessonNumber: number): LessonVideo {
  return {
    mode: "animation",
    src: `/videos/lesson-${lessonNumber}.mp4`,
    sceneDurationMs: SCENE_DURATION_MS,
  };
}

export const LESSONS: readonly LessonContent[] = [
  {
    id: "lesson-1",
    number: 1,
    title: "第1课",
    theme: "人和日月",
    badgeColor: "#E25B2A",
    stageColor: "#FFF1E4",
    introSpeech: "第1课。看一看动画，也可以直接做练习。",
    rewardSpeech: "太棒了！第1课完成了。",
    rewardName: "太阳印章",
    video: videoFile(1),
    characters: [
      character("ren", "人", "rén", "一个人", "人。一个人。"),
      character("kou", "口", "kǒu", "张开的口", "口。张开的口。"),
      character("shou", "手", "shǒu", "这是手", "手。这是手。"),
      character("ri", "日", "rì", "太阳", "日。太阳就是日。"),
      character("yue", "月", "yuè", "月亮", "月。弯弯的月亮。"),
    ],
  },
  {
    id: "lesson-2",
    number: 2,
    title: "第2课",
    theme: "大自然",
    badgeColor: "#1F8A4C",
    stageColor: "#E7F7EE",
    introSpeech: "第2课。看一看动画，也可以直接做练习。",
    rewardSpeech: "太棒了！第2课完成了。",
    rewardName: "山水印章",
    video: videoFile(2),
    characters: [
      character("shan", "山", "shān", "高山", "山。高高的山。"),
      character("shui", "水", "shuǐ", "流水", "水。流动的水。"),
      character("huo", "火", "huǒ", "火焰", "火。红色的火。"),
      character("mu", "木", "mù", "树木", "木。树木的木。"),
      character("tu", "土", "tǔ", "泥土", "土。脚下的土。"),
    ],
  },
  {
    id: "lesson-3",
    number: 3,
    title: "第3课",
    theme: "比一比",
    badgeColor: "#2F6FED",
    stageColor: "#E8F0FF",
    introSpeech: "第3课。看一看动画，也可以直接做练习。",
    rewardSpeech: "太棒了！第3课完成了。",
    rewardName: "方向印章",
    video: videoFile(3),
    characters: [
      character("da", "大", "dà", "很大", "大。很大很大。"),
      character("xiao", "小", "xiǎo", "很小", "小。很小很小。"),
      character("shang", "上", "shàng", "向上", "上。向上的上。"),
      character("xia", "下", "xià", "向下", "下。向下的下。"),
      character("zhong", "中", "zhōng", "正中间", "中。正中间。"),
    ],
  },
  {
    id: "lesson-4",
    number: 4,
    title: "第4课",
    theme: "说话用的字",
    badgeColor: "#D63B74",
    stageColor: "#FDE8F1",
    introSpeech: "第4课。看一看动画，也可以直接做练习。",
    rewardSpeech: "太棒了！第4课完成了。",
    rewardName: "说话印章",
    video: videoFile(4),
    characters: [
      character("wo", "我", "wǒ", "我自己", "我。指着自己。"),
      character("ni", "你", "nǐ", "就是你", "你。指着对方。"),
      character("de", "的", "de", "我的小球", "的。我的小球。"),
      character("shi", "是", "shì", "对，是", "是。点头说是。"),
      character("le", "了", "le", "做完了", "了。做完了。"),
    ],
  },
];

/** 英语、数学、古诗只展示「即将推出」，不能进入学习。 */
export const COMING_SOON: readonly ComingSoonSubject[] = [
  { id: "english", title: "英语", badge: "即将推出" },
  { id: "math", title: "数学", badge: "即将推出" },
  { id: "poetry", title: "古诗", badge: "即将推出" },
];

export function lessonCharacterCount(): number {
  return LESSONS.reduce((sum, lesson) => sum + lesson.characters.length, 0);
}

export function findLesson(number: number): LessonContent | undefined {
  return LESSONS.find((lesson) => lesson.number === number);
}

export function characterById(lesson: LessonContent, characterId: string): CharacterContent {
  const found = lesson.characters.find((character) => character.id === characterId);
  if (!found) throw new Error(`缺少汉字：${characterId}`);
  return found;
}

/** 只有明确指定文件、且文件没有播放失败时才用视频标签。 */
export function shouldUseFileVideo(video: LessonVideo, isFileBroken: boolean): boolean {
  if (isFileBroken) return false;
  if (video.mode !== "file") return false;
  return video.src.trim().length > 0;
}

export function assertLessonContent(): void {
  assertLessonShape();
  assertUniqueCharacters();
  assertMediaPaths();
  assertComingSoon();
}

function assertLessonShape(): void {
  if (LESSONS.length !== REQUIRED_LESSON_COUNT) throw new Error("识字课应为 4 课");
  LESSONS.forEach((lesson, index) => {
    if (lesson.number !== index + 1) throw new Error(`课序不正确：${lesson.title}`);
    if (lesson.characters.length !== CHARACTERS_PER_LESSON) {
      throw new Error(`${lesson.title} 应有 5 个汉字`);
    }
  });
  if (lessonCharacterCount() < MIN_CHARACTER_TOTAL) throw new Error("常用汉字不足 20 个");
}

function assertUniqueCharacters(): void {
  const ids = new Set<string>();
  const chars = new Set<string>();
  LESSONS.forEach((lesson) => {
    lesson.characters.forEach((character) => {
      if (ids.has(character.id) || chars.has(character.char)) {
        throw new Error(`汉字重复：${character.char}`);
      }
      ids.add(character.id);
      chars.add(character.char);
      if (!character.pronounce || !character.videoSpeech || !character.caption || !character.pinyin) {
        throw new Error(`汉字内容不完整：${character.char}`);
      }
    });
  });
}

function assertMediaPaths(): void {
  LESSONS.forEach((lesson) => {
    if (!lesson.video.src.startsWith("/videos/") || !lesson.video.src.endsWith(".mp4")) {
      throw new Error(`${lesson.title} 的视频路径不正确`);
    }
    lesson.characters.forEach((character) => {
      if (!character.image.startsWith("/pictures/") || !character.image.endsWith(".svg")) {
        throw new Error(`${character.char} 的图片路径不正确`);
      }
    });
  });
}

function assertComingSoon(): void {
  const titles = COMING_SOON.map((subject) => subject.title).join(",");
  if (titles !== "英语,数学,古诗") throw new Error("即将推出的科目不正确");
  COMING_SOON.forEach((subject) => {
    if (subject.badge !== "即将推出") throw new Error(`${subject.title} 必须标注即将推出`);
    const clashes = LESSONS.some((lesson) => lesson.id === subject.id);
    if (clashes) throw new Error(`${subject.title} 不能做成可进入的课`);
  });
}
