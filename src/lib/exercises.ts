import { SITE, type CharacterContent, type LessonContent } from "../content/lessons";

const OPTION_COUNT = 4;
const DISTRACTOR_COUNT = OPTION_COUNT - 1;

export const EXERCISE_KIND = {
  listenPickChar: "listen-pick-char",
  seeCharPickPicture: "see-char-pick-picture",
} as const;

export type ExerciseKind = (typeof EXERCISE_KIND)[keyof typeof EXERCISE_KIND];

export interface ExerciseQuestion {
  id: string;
  kind: ExerciseKind;
  promptSpeech: string;
  answerCharacterId: string;
  optionCharacterIds: string[];
}

export function buildExercises(
  lesson: LessonContent,
  catalog: readonly LessonContent[],
): ExerciseQuestion[] {
  const listen = lesson.characters.map((character) =>
    createQuestion(lesson, catalog, character, EXERCISE_KIND.listenPickChar, false),
  );
  const picture = lesson.characters.map((character, index) =>
    createQuestion(lesson, catalog, character, EXERCISE_KIND.seeCharPickPicture, index === 0),
  );
  return [...listen, ...picture];
}

function createQuestion(
  lesson: LessonContent,
  catalog: readonly LessonContent[],
  character: CharacterContent,
  kind: ExerciseKind,
  isFirstPicture: boolean,
): ExerciseQuestion {
  const seed = `${lesson.id}:${kind}:${character.id}`;
  const distractors = distractorIds(catalog, lesson, character.id, seed);
  return {
    id: seed,
    kind,
    promptSpeech: promptFor(kind, character, isFirstPicture),
    answerCharacterId: character.id,
    optionCharacterIds: placeAnswer(distractors, character.id, seed),
  };
}

function promptFor(kind: ExerciseKind, character: CharacterContent, isFirstPicture: boolean): string {
  if (kind === EXERCISE_KIND.listenPickChar) {
    return `${SITE.listenSpeechLead}。${character.pronounce}`;
  }
  if (isFirstPicture) return `${SITE.pictureRoundLead}。${SITE.pictureSpeech}`;
  return SITE.pictureSpeech;
}

function distractorIds(
  catalog: readonly LessonContent[],
  lesson: LessonContent,
  answerId: string,
  seed: string,
): string[] {
  const sameLesson = lesson.characters.filter((character) => character.id !== answerId);
  const picked = stablePick(sameLesson, DISTRACTOR_COUNT, seed);
  if (picked.length >= DISTRACTOR_COUNT) return picked.map((character) => character.id);
  const pickedIds = new Set(picked.map((character) => character.id));
  const extras = catalog
    .flatMap((catalogLesson) => catalogLesson.characters)
    .filter((character) => character.id !== answerId && !pickedIds.has(character.id));
  const filled = [...picked, ...stablePick(extras, DISTRACTOR_COUNT - picked.length, seed)];
  return filled.map((character) => character.id);
}

function placeAnswer(distractorIds: string[], answerId: string, seed: string): string[] {
  const slot = hashSeed(`${seed}:slot`) % (distractorIds.length + 1);
  const placed = [...distractorIds];
  placed.splice(slot, 0, answerId);
  return placed;
}

function stablePick<T extends { id: string }>(pool: readonly T[], count: number, seed: string): T[] {
  return [...pool]
    .sort((left, right) => hashSeed(seed + left.id) - hashSeed(seed + right.id) || left.id.localeCompare(right.id))
    .slice(0, count);
}

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
