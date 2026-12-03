const SPEECH_RATE = 0.84;
const SPEECH_PITCH = 1.04;
const SPEECH_LANG = "zh-CN";
const RETRY_DELAY_MS = 140;
const RESUME_INTERVAL_MS = 400;

let retryTimer = 0;
let resumeTimer = 0;

export function prepareVoices(): void {
  if (!canUseSpeech()) return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    window.speechSynthesis.getVoices();
  });
  // iPad 要先有一次点击，后面的朗读才出声。
  window.addEventListener(
    "pointerdown",
    () => {
      window.speechSynthesis.resume();
    },
    { once: true },
  );
}

/**
 * 点击里同步 speak，兼容 iPad Safari 的手势限制。
 * Chrome 有时会把紧跟 cancel 的那句吞掉，所以没开始时再补一次。
 */
export function speakChinese(text: string): void {
  if (!canUseSpeech() || text.trim().length === 0) return;
  window.clearTimeout(retryTimer);
  const synth = window.speechSynthesis;
  const utterance = createUtterance(text);
  let hasStarted = false;
  utterance.onstart = () => {
    hasStarted = true;
  };
  synth.resume();
  synth.cancel();
  synth.speak(utterance);
  keepSynthAwake();
  retryTimer = window.setTimeout(() => {
    if (hasStarted || synth.speaking || synth.pending) {
      synth.resume();
      return;
    }
    synth.speak(createUtterance(text));
    keepSynthAwake();
  }, RETRY_DELAY_MS);
}

export function stopSpeech(): void {
  if (!canUseSpeech()) return;
  window.clearTimeout(retryTimer);
  window.clearInterval(resumeTimer);
  window.speechSynthesis.cancel();
}

function createUtterance(text: string): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = SPEECH_LANG;
  utterance.rate = SPEECH_RATE;
  utterance.pitch = SPEECH_PITCH;
  const voice = pickChineseVoice(window.speechSynthesis.getVoices());
  if (voice) utterance.voice = voice;
  return utterance;
}

function pickChineseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const chinese = voices.filter((voice) => voice.lang.toLowerCase().startsWith("zh"));
  const preferred = chinese.find((voice) => /ting|meijia|sinji|yaoyao|xiaoxiao|huihui|普通话/i.test(voice.name));
  return preferred ?? chinese[0];
}

function keepSynthAwake(): void {
  window.clearInterval(resumeTimer);
  resumeTimer = window.setInterval(() => {
    if (!window.speechSynthesis.speaking) {
      window.clearInterval(resumeTimer);
      return;
    }
    window.speechSynthesis.resume();
  }, RESUME_INTERVAL_MS);
}

function canUseSpeech(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
