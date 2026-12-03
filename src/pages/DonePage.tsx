import { useEffect } from "react";
import { LESSONS, SITE, findLesson, lessonCharacterCount, type LessonContent } from "../content/lessons";
import { Confetti } from "../components/Confetti";
import { TopBar } from "../components/Chrome";
import { Stars } from "../components/Stars";
import { buildExercises } from "../lib/exercises";
import { learnedIds, readProgress } from "../lib/progress";
import { goTo, usePageTitle } from "../lib/route";
import { speakChinese } from "../lib/speech";

export function DonePage({ lesson }: { lesson: LessonContent }) {
  const progress = readProgress();
  const record = progress.lessons[lesson.id];
  const known = learnedIds(LESSONS, progress).size;
  const upcoming = findLesson(lesson.number + 1);
  usePageTitle(SITE.rewardTitle);
  useEffect(() => {
    if (!record?.isCompleted) goTo(`/lesson/${lesson.number}/practice`);
  }, [record?.isCompleted, lesson.number]);
  if (!record?.isCompleted) return null;
  return (
    <main className="page page-done">
      <TopBar title={lesson.title} speechText={lesson.rewardSpeech} onBack={() => goTo("/")} />
      <Confetti />
      <h2>{SITE.rewardTitle}</h2>
      <div data-stars={record.stars}>
        <Stars filled={record.stars} size="large" />
      </div>
      <RewardSeal lessonNumber={lesson.number} />
      <p className="reward-name">{lesson.rewardName}</p>
      <p className="quiet">{SITE.learnedMark}</p>
      <p className="char-row result-chars">
        {lesson.characters.map((character) => (
          <span key={character.id} className="char is-learned">{character.char}</span>
        ))}
      </p>
      {known >= lessonCharacterCount() ? <p className="all-done">{SITE.allDoneText}</p> : null}
      <div className="action-stack">
        <button type="button" className="primary-button" data-action="next-lesson" onClick={() => goAfter(lesson, Boolean(upcoming))}>
          {upcoming ? SITE.nextLessonLabel : SITE.homeLabel}
        </button>
        <button type="button" className="ghost-button wide" data-action="retry" onClick={() => retryLesson(lesson)}>
          {SITE.retryLabel}
        </button>
      </div>
    </main>
  );
}

function RewardSeal({ lessonNumber }: { lessonNumber: number }) {
  return (
    <svg className="seal" viewBox="0 0 200 200" aria-hidden="true">
      <rect x="18" y="18" width="164" height="164" rx="22" fill="#D23B2E" />
      <rect x="34" y="34" width="132" height="132" rx="12" fill="none" stroke="#FFF6E4" strokeWidth="6" />
      <text x="100" y="124" textAnchor="middle" fill="#FFF6E4" fontSize="72" fontWeight="800">
        {lessonNumber}
      </text>
    </svg>
  );
}

function goAfter(lesson: LessonContent, hasUpcoming: boolean): void {
  const upcoming = findLesson(lesson.number + 1);
  if (!hasUpcoming || !upcoming) {
    speakChinese(SITE.homeSpeech);
    goTo("/");
    return;
  }
  speakChinese(upcoming.introSpeech);
  goTo(`/lesson/${upcoming.number}`);
}

function retryLesson(lesson: LessonContent): void {
  const questions = buildExercises(lesson, LESSONS);
  speakChinese(questions[0]?.promptSpeech ?? lesson.introSpeech);
  goTo(`/lesson/${lesson.number}/practice`);
}
