const CORRECT_NOTES = [523.25, 659.25, 783.99];
const WRONG_NOTES = [196, 164.81];
const TONE_GAIN = 0.05;

let sharedContext: AudioContext | null = null;

/** 对错提示用现场合成的短音，不依赖音频文件。 */
export function playFeedbackTone(isCorrect: boolean): void {
  const context = toneContext();
  if (!context) return;
  if (context.state === "suspended") void context.resume();
  const notes = isCorrect ? CORRECT_NOTES : WRONG_NOTES;
  notes.forEach((frequency, index) => {
    scheduleTone(context, frequency, index * 0.09, isCorrect ? 0.14 : 0.18);
  });
}

function toneContext(): AudioContext | null {
  if (typeof window === "undefined" || !window.AudioContext) return null;
  if (!sharedContext) sharedContext = new window.AudioContext();
  return sharedContext;
}

function scheduleTone(context: AudioContext, frequency: number, startIn: number, duration: number): void {
  const start = context.currentTime + startIn;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(TONE_GAIN, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}
