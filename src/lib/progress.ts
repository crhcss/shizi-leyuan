import type { LessonContent } from "../content/lessons";

/** 进度只写在本机浏览器，刷新后还在；换设备不会跟着走。 */
export const PROGRESS_STORAGE_KEY = "shizi-leyuan-progress-v1";

const MAX_STARS = 3;
const GREAT_STAR_RATIO = 0.85;
const GOOD_STAR_RATIO = 0.6;
const MIN_STARS_WHEN_DONE = 1;

export interface LessonRecord {
  isCompleted: boolean;
  stars: number;
  learnedCharacterIds: string[];
}

export interface LearningProgress {
  lessons: Record<string, LessonRecord>;
}

let memoryProgress = emptyProgress();
let hasStorageFailed = false;

export function emptyProgress(): LearningProgress {
  return { lessons: {} };
}

export function starsForAccuracy(firstTryCorrect: number, total: number): number {
  if (total <= 0) return MIN_STARS_WHEN_DONE;
  const ratio = firstTryCorrect / total;
  if (ratio >= GREAT_STAR_RATIO) return MAX_STARS;
  if (ratio >= GOOD_STAR_RATIO) return 2;
  return MIN_STARS_WHEN_DONE;
}

export function readProgress(): LearningProgress {
  if (hasStorageFailed) return memoryProgress;
  try {
    const stored = parseProgress(window.localStorage.getItem(PROGRESS_STORAGE_KEY));
    memoryProgress = stored;
    return stored;
  } catch (error) {
    hasStorageFailed = true;
    console.error("读取识字进度失败", error);
    return memoryProgress;
  }
}

export function markCharacterLearned(lessonId: string, characterId: string): void {
  const progress = readProgress();
  const previous = progress.lessons[lessonId] ?? emptyRecord();
  const learned = new Set(previous.learnedCharacterIds);
  learned.add(characterId);
  progress.lessons[lessonId] = { ...previous, learnedCharacterIds: [...learned] };
  saveProgress(progress);
}

export function completeLesson(lessonId: string, stars: number, characterIds: readonly string[]): void {
  const progress = readProgress();
  const previous = progress.lessons[lessonId] ?? emptyRecord();
  const learned = new Set([...previous.learnedCharacterIds, ...characterIds]);
  progress.lessons[lessonId] = {
    isCompleted: true,
    stars: Math.max(previous.stars, clampStars(stars)),
    learnedCharacterIds: [...learned],
  };
  saveProgress(progress);
}

export function learnedIds(catalog: readonly LessonContent[], progress: LearningProgress): Set<string> {
  const validIds = new Set(catalog.flatMap((lesson) => lesson.characters.map((character) => character.id)));
  const known = new Set<string>();
  Object.values(progress.lessons).forEach((record) => {
    record.learnedCharacterIds.forEach((characterId) => {
      if (validIds.has(characterId)) known.add(characterId);
    });
  });
  return known;
}

export function parseProgress(raw: string | null): LearningProgress {
  if (!raw) return emptyProgress();
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed)) return emptyProgress();
  const lessons = parsed.lessons;
  if (!isRecord(lessons)) return emptyProgress();
  return { lessons: sanitizeLessons(lessons) };
}

function saveProgress(progress: LearningProgress): void {
  memoryProgress = progress;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    hasStorageFailed = true;
    console.error("保存识字进度失败", error);
  }
}

function sanitizeLessons(rawLessons: Record<string, unknown>): Record<string, LessonRecord> {
  const lessons: Record<string, LessonRecord> = {};
  Object.entries(rawLessons).forEach(([lessonId, value]) => {
    const record = sanitizeRecord(value);
    if (record) lessons[lessonId] = record;
  });
  return lessons;
}

function sanitizeRecord(value: unknown): LessonRecord | null {
  if (!isRecord(value)) return null;
  if (typeof value.isCompleted !== "boolean" || !Array.isArray(value.learnedCharacterIds)) return null;
  const learnedCharacterIds = value.learnedCharacterIds.filter((characterId) => typeof characterId === "string");
  const stars = typeof value.stars === "number" ? clampStars(value.stars) : 0;
  return { isCompleted: value.isCompleted, stars, learnedCharacterIds };
}

function emptyRecord(): LessonRecord {
  return { isCompleted: false, stars: 0, learnedCharacterIds: [] };
}

function clampStars(stars: number): number {
  if (!Number.isFinite(stars)) return 0;
  return Math.max(0, Math.min(MAX_STARS, Math.round(stars)));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
