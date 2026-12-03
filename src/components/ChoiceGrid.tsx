import { characterById, type LessonContent } from "../content/lessons";
import { EXERCISE_KIND, type ExerciseQuestion } from "../lib/exercises";
import type { PracticeFeedback } from "../lib/usePracticeSession";
import { Sticker } from "./Sticker";

interface ChoiceGridProps {
  lesson: LessonContent;
  question: ExerciseQuestion;
  feedback: PracticeFeedback;
  pickedId: string | null;
  onPick: (characterId: string) => void;
}

export function ChoiceGrid({ lesson, question, feedback, pickedId, onPick }: ChoiceGridProps) {
  return (
    <div className="choice-grid">
      {question.optionCharacterIds.map((characterId, optionIndex) => (
        <ChoiceButton
          key={`${question.id}-${characterId}`}
          lesson={lesson}
          question={question}
          characterId={characterId}
          optionIndex={optionIndex}
          feedback={feedback}
          pickedId={pickedId}
          onPick={onPick}
        />
      ))}
    </div>
  );
}

function ChoiceButton({
  lesson,
  question,
  characterId,
  optionIndex,
  feedback,
  pickedId,
  onPick,
}: ChoiceGridProps & { characterId: string; optionIndex: number }) {
  const option = characterById(lesson, characterId);
  const isCorrectPick = feedback === "correct" && characterId === question.answerCharacterId;
  const isWrongPick = feedback === "wrong" && characterId === pickedId;
  const isLocked = feedback !== "idle";
  const isListen = question.kind === EXERCISE_KIND.listenPickChar;
  return (
    <button
      type="button"
      className={choiceClass(isCorrectPick, isWrongPick)}
      data-choice={characterId}
      aria-disabled={isLocked}
      aria-label={isListen ? option.char : `图片${optionIndex + 1}`}
      onClick={() => {
        if (isLocked) return;
        onPick(characterId);
      }}
    >
      {isListen ? <span className="choice-char">{option.char}</span> : <Sticker className="choice-art" src={option.image} />}
    </button>
  );
}

function choiceClass(isCorrectPick: boolean, isWrongPick: boolean): string {
  if (isCorrectPick) return "choice is-correct";
  if (isWrongPick) return "choice is-wrong";
  return "choice";
}
