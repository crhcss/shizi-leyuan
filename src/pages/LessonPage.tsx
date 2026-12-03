import { useState } from "react";
import { LESSONS, SITE, type LessonContent } from "../content/lessons";
import { TopBar } from "../components/Chrome";
import { LessonPlayer } from "../components/LessonPlayer";
import { buildExercises } from "../lib/exercises";
import { goTo, usePageTitle } from "../lib/route";
import { speakChinese } from "../lib/speech";

export function LessonPage({ lesson }: { lesson: LessonContent }) {
  const [line, setLine] = useState(lesson.introSpeech);
  usePageTitle(lesson.title);
  return (
    <main className="page page-lesson">
      <TopBar title={lesson.title} speechText={line} onBack={() => goTo("/")} />
      <p className="theme-line">{lesson.theme}</p>
      <LessonPlayer lesson={lesson} onLineChange={setLine} />
      <div className="action-stack">
        <button type="button" className="primary-button" data-action="practice" onClick={() => startPractice(lesson)}>
          {SITE.practiceLabel}
        </button>
        <p className="quiet">{SITE.practiceHint}</p>
      </div>
    </main>
  );
}

function startPractice(lesson: LessonContent): void {
  const questions = buildExercises(lesson, LESSONS);
  speakChinese(questions[0]?.promptSpeech ?? lesson.introSpeech);
  goTo(`/lesson/${lesson.number}/practice`);
}
