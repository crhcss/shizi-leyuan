import { SITE } from "../content/lessons";
import { speakChinese } from "../lib/speech";

export function TopBar({ title, speechText, onBack }: { title: string; speechText: string; onBack: () => void }) {
  return (
    <header className="topbar">
      <button type="button" className="back-button" data-action="back" onClick={onBack}>
        <span aria-hidden="true">←</span>
        {SITE.backLabel}
      </button>
      <h1>{title}</h1>
      <SpeakerButton speechText={speechText} />
    </header>
  );
}

export function SpeakerButton({ speechText, size = "regular" }: { speechText: string; size?: "regular" | "giant" }) {
  const className = size === "giant" ? "speaker is-giant" : "speaker";
  return (
    <button type="button" className={className} aria-label={SITE.speakerLabel} onClick={() => speakChinese(speechText)}>
      <SpeakerIcon />
      {size === "giant" ? <span>{SITE.speakerLabel}</span> : null}
    </button>
  );
}

function SpeakerIcon() {
  return (
    <svg className="speaker-icon" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 18h8l12-10v32L16 30H8z" fill="currentColor" />
      <path d="M34 16a10 10 0 0 1 0 16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M38 11a16 16 0 0 1 0 26" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
