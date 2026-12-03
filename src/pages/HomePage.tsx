import { COMING_SOON, LESSONS, SITE, lessonCharacterCount, type LessonContent } from "../content/lessons";
import { Mascot } from "../components/Mascot";
import { SpeakerButton } from "../components/Chrome";
import { Stars } from "../components/Stars";
import { learnedIds, readProgress, type LearningProgress } from "../lib/progress";
import { goTo, usePageTitle } from "../lib/route";
import { speakChinese } from "../lib/speech";

export function HomePage() {
  const progress = readProgress();
  const known = learnedIds(LESSONS, progress);
  const total = lessonCharacterCount();
  usePageTitle(SITE.name);
  return (
    <main className="home">
      <HomeHero known={known.size} total={total} />
      <nav className="lesson-list" aria-label={SITE.homeBubble}>
        {LESSONS.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} progress={progress} known={known} />
        ))}
      </nav>
      <ComingSoonSection />
    </main>
  );
}

function HomeHero({ known, total }: { known: number; total: number }) {
  const ratio = total === 0 ? 0 : known / total;
  return (
    <header className="hero">
      <div className="hero-tools">
        <button type="button" className="ghost-button" data-action="parent" onClick={() => goTo("/parent")}>
          {SITE.parentLink}
        </button>
        <SpeakerButton speechText={SITE.homeSpeech} />
      </div>
      <div className="hero-identity">
        <Mascot />
        <div>
          <h1>{SITE.name}</h1>
          <p className="bubble">{SITE.homeBubble}</p>
        </div>
      </div>
      <p className="learned">
        {SITE.learnedPrefix} <strong data-learned-count={known}>{known}</strong> {SITE.learnedSuffix}
      </p>
      <div className="meter" aria-hidden="true">
        <span style={{ width: `${ratio * 100}%` }} />
      </div>
    </header>
  );
}

function LessonCard({
  lesson,
  progress,
  known,
}: {
  lesson: LessonContent;
  progress: LearningProgress;
  known: Set<string>;
}) {
  const record = progress.lessons[lesson.id];
  const badge = continueBadge(lesson, progress);
  return (
    <button
      type="button"
      className="lesson-card"
      data-lesson={lesson.number}
      onClick={() => openLesson(lesson)}
    >
      <span className="lesson-index" style={{ background: lesson.badgeColor }} aria-hidden="true">
        {lesson.number}
      </span>
      <span className="lesson-main">
        <span className="lesson-title">
          {lesson.title}
          {badge ? <span className="pill">{badge}</span> : null}
        </span>
        <span className="char-row">
          {lesson.characters.map((character) => (
            <span key={character.id} className={known.has(character.id) ? "char is-learned" : "char"}>
              {character.char}
            </span>
          ))}
        </span>
      </span>
      {record?.isCompleted ? <Stars filled={record.stars} /> : <span className="enter-mark" aria-hidden="true">›</span>}
    </button>
  );
}

function ComingSoonSection() {
  return (
    <section className="soon" aria-label={SITE.comingSoonHeading}>
      <h2>{SITE.comingSoonHeading}</h2>
      <div className="soon-list">
        {COMING_SOON.map((subject) => (
          <button
            key={subject.id}
            type="button"
            className="soon-card"
            disabled
            data-coming-soon={subject.id}
            aria-label={`${subject.title} ${subject.badge}`}
          >
            <span>{subject.title}</span>
            <span className="soon-badge">{subject.badge}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function openLesson(lesson: LessonContent): void {
  speakChinese(lesson.introSpeech);
  goTo(`/lesson/${lesson.number}`);
}

function continueBadge(lesson: LessonContent, progress: LearningProgress): string | null {
  const firstOpen = LESSONS.find((candidate) => !progress.lessons[candidate.id]?.isCompleted);
  if (firstOpen?.id !== lesson.id) return null;
  const learned = progress.lessons[lesson.id]?.learnedCharacterIds.length ?? 0;
  return learned > 0 ? SITE.continueLabel : SITE.startLabel;
}
