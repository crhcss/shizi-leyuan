import { useEffect, useMemo, useRef, useState } from "react";
import { LESSONS, SITE, characterById, lessonCharacterCount, type LessonContent } from "../content/lessons";
import { buildExercises, type ExerciseQuestion } from "./exercises";
import { completeLesson, learnedIds, markCharacterLearned, readProgress, starsForAccuracy } from "./progress";
import { goTo } from "./route";
import { speakChinese } from "./speech";
import { playFeedbackTone } from "./tones";

const WRONG_LOCK_MS = 720;
const PINYIN_HINT_AFTER_WRONG = 2;

export type PracticeFeedback = "idle" | "correct" | "wrong";

export function usePracticeSession(lesson: LessonContent) {
  const questions = useMemo(() => buildExercises(lesson, LESSONS), [lesson]);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<PracticeFeedback>("idle");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [wrongCount, setWrongCount] = useState(0);
  const [isPinyinOpen, setIsPinyinOpen] = useState(false);
  const firstTryCorrectRef = useRef(0);
  const wrongTimerRef = useRef(0);
  const question = questions[index];
  const answer = question ? characterById(lesson, question.answerCharacterId) : undefined;

  useEffect(() => () => window.clearTimeout(wrongTimerRef.current), []);

  function onPick(optionId: string): void {
    if (!question || !answer || feedback !== "idle") return;
    setPickedId(optionId);
    if (optionId !== question.answerCharacterId) {
      markWrong();
      return;
    }
    markRight(question, answer.char);
  }

  function markWrong(): void {
    setFeedback("wrong");
    setWrongCount((count) => count + 1);
    speakChinese(SITE.wrongSpeech);
    playFeedbackTone(false);
    window.clearTimeout(wrongTimerRef.current);
    wrongTimerRef.current = window.setTimeout(() => {
      setFeedback("idle");
      setPickedId(null);
    }, WRONG_LOCK_MS);
  }

  function markRight(current: ExerciseQuestion, answerChar: string): void {
    if (wrongCount === 0) firstTryCorrectRef.current += 1;
    markCharacterLearned(lesson.id, current.answerCharacterId);
    setFeedback("correct");
    speakChinese(`${SITE.correctSpeech}，${answerChar}`);
    playFeedbackTone(true);
    window.clearTimeout(wrongTimerRef.current);
  }

  function onNext(): void {
    if (index >= questions.length - 1) {
      finishPractice(lesson, firstTryCorrectRef.current, questions.length);
      return;
    }
    window.clearTimeout(wrongTimerRef.current);
    const upcoming = questions[index + 1];
    speakChinese(upcoming.promptSpeech);
    setIndex(index + 1);
    resetPromptState(setFeedback, setPickedId, setWrongCount, setIsPinyinOpen);
  }

  return {
    questions,
    index,
    question,
    answer,
    feedback,
    pickedId,
    wrongCount,
    shouldShowPinyin: isPinyinOpen || wrongCount >= PINYIN_HINT_AFTER_WRONG,
    onPick,
    onNext,
    revealPinyin: () => setIsPinyinOpen(true),
  };
}

function finishPractice(lesson: LessonContent, firstTryCorrect: number, total: number): void {
  const stars = starsForAccuracy(firstTryCorrect, total);
  completeLesson(lesson.id, stars, lesson.characters.map((character) => character.id));
  const known = learnedIds(LESSONS, readProgress());
  const speech = known.size >= lessonCharacterCount() ? SITE.allDoneSpeech : lesson.rewardSpeech;
  speakChinese(speech);
  goTo(`/lesson/${lesson.number}/done`);
}

function resetPromptState(
  setFeedback: (feedback: PracticeFeedback) => void,
  setPickedId: (pickedId: string | null) => void,
  setWrongCount: (wrongCount: number) => void,
  setIsPinyinOpen: (isOpen: boolean) => void,
): void {
  setFeedback("idle");
  setPickedId(null);
  setWrongCount(0);
  setIsPinyinOpen(false);
}
