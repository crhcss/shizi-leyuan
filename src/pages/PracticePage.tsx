import { SITE, type LessonContent } from "../content/lessons";
import { SpeakerButton, TopBar } from "../components/Chrome";
import { ChoiceGrid } from "../components/ChoiceGrid";
import { EXERCISE_KIND } from "../lib/exercises";
import { goTo, usePageTitle } from "../lib/route";
import { usePracticeSession } from "../lib/usePracticeSession";

export function PracticePage({ lesson }: { lesson: LessonContent }) {
  const session = usePracticeSession(lesson);
  const { question, answer } = session;
  const title = question?.kind === EXERCISE_KIND.seeCharPickPicture ? SITE.pictureTitle : SITE.listenTitle;
  usePageTitle(`${lesson.title} ${title}`);
  if (!question || !answer) return <p className="prompt">{SITE.errorText}</p>;
  const isListen = question.kind === EXERCISE_KIND.listenPickChar;
  const liveText = liveMessage(session.feedback, session.wrongCount);
  return (
    <main className="page page-practice">
      <TopBar title={title} speechText={question.promptSpeech} onBack={() => goTo(`/lesson/${lesson.number}`)} />
      <QuestionDots index={session.index} total={session.questions.length} />
      <p className="prompt">{isListen ? SITE.listenHint : SITE.pictureHint}</p>
      {isListen ? (
        <ListenPrompt
          speechText={question.promptSpeech}
          pinyin={answer.pinyin}
          shouldShowPinyin={session.shouldShowPinyin}
          onReveal={session.revealPinyin}
        />
      ) : (
        <p className="giant-char">{answer.char}</p>
      )}
      <ChoiceGrid
        lesson={lesson}
        question={question}
        feedback={session.feedback}
        pickedId={session.pickedId}
        onPick={session.onPick}
      />
      <FeedbackDock feedback={session.feedback} onNext={session.onNext} />
      <p className="live" aria-live="polite">{liveText}</p>
    </main>
  );
}

function ListenPrompt({
  speechText,
  pinyin,
  shouldShowPinyin,
  onReveal,
}: {
  speechText: string;
  pinyin: string;
  shouldShowPinyin: boolean;
  onReveal: () => void;
}) {
  return (
    <div className="listen-prompt">
      <SpeakerButton speechText={speechText} size="giant" />
      {shouldShowPinyin ? <p className="pinyin">{pinyin}</p> : null}
      <button type="button" className="pinyin-button" data-action="pinyin" onClick={onReveal}>
        {SITE.pinyinHelp}
      </button>
    </div>
  );
}

function QuestionDots({ index, total }: { index: number; total: number }) {
  return (
    <div className="dots" aria-label={`第 ${index + 1} 题，共 ${total} 题`}>
      {Array.from({ length: total }, (_, dotIndex) => (
        <span key={dotIndex} className={dotClass(dotIndex, index)} />
      ))}
    </div>
  );
}

function FeedbackDock({ feedback, onNext }: { feedback: "idle" | "correct" | "wrong"; onNext: () => void }) {
  if (feedback === "idle") return null;
  if (feedback === "wrong") {
    return (
      <div className="feedback-dock">
        <p className="banner is-wrong" data-feedback="wrong">{SITE.wrongSpeech}</p>
      </div>
    );
  }
  return (
    <div className="feedback-dock">
      <div className="banner is-correct" data-feedback="correct">
        <p>{SITE.correctSpeech}</p>
        <button type="button" className="primary-button" data-action="next" onClick={onNext}>
          {SITE.nextLabel}
        </button>
      </div>
    </div>
  );
}

function dotClass(dotIndex: number, current: number): string {
  if (dotIndex < current) return "dot is-done";
  if (dotIndex === current) return "dot is-current";
  return "dot";
}

function liveMessage(feedback: "idle" | "correct" | "wrong", wrongCount: number): string {
  if (feedback === "correct") return SITE.correctSpeech;
  if (feedback === "wrong") return `${SITE.wrongSpeech} ${wrongCount}`;
  return "";
}
