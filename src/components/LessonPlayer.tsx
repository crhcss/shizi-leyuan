import { useEffect, useRef, useState, type KeyboardEvent, type SyntheticEvent } from "react";
import { SITE, shouldUseFileVideo, type LessonContent } from "../content/lessons";
import { publicAssetUrl } from "../lib/publicAssetUrl";
import { speakChinese, stopSpeech } from "../lib/speech";
import { Sticker } from "./Sticker";

const MAX_FRAME_MS = 100;
const END_EPSILON_MS = 16;
const SEEK_KEY_STEP = 0.05;

interface PlayerProps {
  lesson: LessonContent;
  onLineChange: (line: string) => void;
}

export function LessonPlayer({ lesson, onLineChange }: PlayerProps) {
  const [isFileBroken, setIsFileBroken] = useState(false);
  if (shouldUseFileVideo(lesson.video, isFileBroken)) {
    return <FileLessonVideo lesson={lesson} onLineChange={onLineChange} onBroken={() => setIsFileBroken(true)} />;
  }
  return <AnimationLessonVideo lesson={lesson} onLineChange={onLineChange} />;
}

function AnimationLessonVideo({ lesson, onLineChange }: PlayerProps) {
  const sceneCount = lesson.characters.length;
  const sceneMs = lesson.video.sceneDurationMs;
  const totalMs = sceneCount * sceneMs;
  const playback = usePlayback(totalMs);
  const [hasStarted, setHasStarted] = useState(false);
  const spokenSceneRef = useRef(-1);
  const sceneIndex = sceneIndexFor(playback.elapsedMs, sceneMs, sceneCount);
  const scene = lesson.characters[sceneIndex];
  const isEnded = totalMs > 0 && playback.elapsedMs >= totalMs - END_EPSILON_MS && !playback.isPlaying;

  useEffect(() => {
    if (!playback.isPlaying || spokenSceneRef.current === sceneIndex) return;
    spokenSceneRef.current = sceneIndex;
    speakChinese(scene.videoSpeech);
  }, [playback.isPlaying, sceneIndex, scene]);

  useEffect(() => {
    if (hasStarted) onLineChange(scene.videoSpeech);
  }, [hasStarted, scene.videoSpeech, onLineChange]);

  function togglePlay(): void {
    if (isEnded) {
      startScene(0, true);
      return;
    }
    if (!playback.isPlaying) {
      startScene(sceneIndex, false);
      return;
    }
    stopSpeech();
    playback.setIsPlaying(false);
  }

  function startScene(index: number, fromStart: boolean): void {
    spokenSceneRef.current = index;
    if (fromStart) playback.seekMs(0);
    playback.setIsPlaying(true);
    setHasStarted(true);
    speakChinese(lesson.characters[index].videoSpeech);
  }

  function onSeek(ratio: number): void {
    const nextMs = clampRatio(ratio) * totalMs;
    const nextIndex = sceneIndexFor(nextMs, sceneMs, sceneCount);
    playback.seekMs(nextMs);
    if (nextIndex === spokenSceneRef.current) return;
    spokenSceneRef.current = nextIndex;
    if (playback.isPlaying) speakChinese(lesson.characters[nextIndex].videoSpeech);
  }

  return (
    <div className="player" data-player="animation">
      <Stage lesson={lesson} sceneIndex={sceneIndex} isPlaying={playback.isPlaying} />
      <PlayerControls
        isPlaying={playback.isPlaying}
        isEnded={isEnded}
        elapsedMs={playback.elapsedMs}
        totalMs={totalMs}
        onToggle={togglePlay}
        onSeek={onSeek}
      />
    </div>
  );
}

function FileLessonVideo({ lesson, onLineChange, onBroken }: PlayerProps & { onBroken: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sceneRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [totalMs, setTotalMs] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const isEnded = totalMs > 0 && elapsedMs >= totalMs - END_EPSILON_MS && !isPlaying;
  const scene = lesson.characters[sceneIndexForRatio(elapsedMs, totalMs, lesson.characters.length)];

  function togglePlay(): void {
    const video = videoRef.current;
    if (!video) return;
    if (video.ended) video.currentTime = 0;
    if (video.paused || video.ended) {
      void video.play().catch(logPlayError);
      return;
    }
    video.pause();
  }

  function onSeek(ratio: number): void {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    video.currentTime = clampRatio(ratio) * video.duration;
  }

  function onTime(event: SyntheticEvent<HTMLVideoElement>): void {
    const video = event.currentTarget;
    const durationMs = Number.isFinite(video.duration) ? video.duration * 1000 : 0;
    setElapsedMs(video.currentTime * 1000);
    publishFileLine(lesson, video.currentTime * 1000, durationMs, sceneRef, onLineChange);
  }

  return (
    <div className="player" data-player="file">
      <div className="stage file-stage" style={{ background: lesson.stageColor }}>
        <video
          ref={videoRef}
          className="file-video"
          src={publicAssetUrl(lesson.video.src)}
          playsInline
          preload="metadata"
          onLoadedMetadata={(event) => {
            setTotalMs(event.currentTarget.duration * 1000);
            setIsReady(true);
          }}
          onTimeUpdate={onTime}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onError={onBroken}
        />
        {isReady ? <p className="stage-char file-char">{scene.char}</p> : null}
        <p className="stage-caption">{isReady ? scene.caption : SITE.videoLoading}</p>
      </div>
      <PlayerControls
        isPlaying={isPlaying}
        isEnded={isEnded}
        elapsedMs={elapsedMs}
        totalMs={totalMs}
        onToggle={togglePlay}
        onSeek={onSeek}
      />
    </div>
  );
}

function Stage({ lesson, sceneIndex, isPlaying }: { lesson: LessonContent; sceneIndex: number; isPlaying: boolean }) {
  const scene = lesson.characters[sceneIndex];
  return (
    <div className={isPlaying ? "stage is-playing" : "stage"} style={{ background: lesson.stageColor }}>
      <div className="stage-body" key={scene.id}>
        <Sticker className="stage-art" src={scene.image} />
        <div className="stage-copy">
          <p className="stage-char">{scene.char}</p>
          <p className="stage-pinyin">{scene.pinyin}</p>
          <p className="stage-caption">{scene.caption}</p>
        </div>
      </div>
    </div>
  );
}

function PlayerControls({
  isPlaying,
  isEnded,
  elapsedMs,
  totalMs,
  onToggle,
  onSeek,
}: {
  isPlaying: boolean;
  isEnded: boolean;
  elapsedMs: number;
  totalMs: number;
  onToggle: () => void;
  onSeek: (ratio: number) => void;
}) {
  const label = isEnded ? SITE.replayLabel : isPlaying ? SITE.pauseLabel : SITE.playLabel;
  return (
    <div className="player-controls">
      <button type="button" className="play-button" data-action="play" onClick={onToggle}>
        <PlayIcon isPlaying={isPlaying} isEnded={isEnded} />
        <span>{label}</span>
      </button>
      <SeekBar elapsedMs={elapsedMs} totalMs={totalMs} onSeek={onSeek} />
      <span className="clock">
        {formatClock(elapsedMs)} / {formatClock(totalMs)}
      </span>
    </div>
  );
}

function SeekBar({ elapsedMs, totalMs, onSeek }: { elapsedMs: number; totalMs: number; onSeek: (ratio: number) => void }) {
  const ratio = totalMs <= 0 ? 0 : elapsedMs / totalMs;
  function seekFrom(clientX: number, element: HTMLDivElement): void {
    const bounds = element.getBoundingClientRect();
    if (bounds.width <= 0) return;
    onSeek((clientX - bounds.left) / bounds.width);
  }
  return (
    <div
      className="seek"
      role="slider"
      tabIndex={0}
      aria-label={SITE.seekLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(ratio * 100)}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        seekFrom(event.clientX, event.currentTarget);
      }}
      onPointerMove={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        seekFrom(event.clientX, event.currentTarget);
      }}
      onKeyDown={(event) => onSeekKey(event, ratio, onSeek)}
    >
      <span className="seek-fill" style={{ width: `${Math.min(100, ratio * 100)}%` }} />
    </div>
  );
}

function PlayIcon({ isPlaying, isEnded }: { isPlaying: boolean; isEnded: boolean }) {
  if (isEnded) return <ReplayGlyph />;
  if (isPlaying) return <PauseGlyph />;
  return <PlayGlyph />;
}

function PlayGlyph() {
  return (
    <svg className="play-icon" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M11 6.5 26 16 11 25.5Z" fill="currentColor" />
    </svg>
  );
}

function PauseGlyph() {
  return (
    <svg className="play-icon" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M9 6h5v20H9zm9 0h5v20h-5z" fill="currentColor" />
    </svg>
  );
}

function ReplayGlyph() {
  return (
    <svg className="play-icon" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 6a10 10 0 1 1-7 3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M8 4v8h8" fill="currentColor" />
    </svg>
  );
}

function usePlayback(totalMs: number) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const elapsedRef = useRef(0);
  useEffect(() => {
    if (!isPlaying) return undefined;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(MAX_FRAME_MS, now - last);
      last = now;
      const next = Math.min(totalMs, elapsedRef.current + delta);
      elapsedRef.current = next;
      setElapsedMs(next);
      if (next >= totalMs) {
        setIsPlaying(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, totalMs]);
  function seekMs(nextMs: number): void {
    const clamped = Math.max(0, Math.min(totalMs, nextMs));
    elapsedRef.current = clamped;
    setElapsedMs(clamped);
  }
  return { elapsedMs, isPlaying, setIsPlaying, seekMs };
}

function publishFileLine(
  lesson: LessonContent,
  currentMs: number,
  durationMs: number,
  sceneRef: { current: number },
  onLineChange: (line: string) => void,
): void {
  const index = sceneIndexForRatio(currentMs, durationMs, lesson.characters.length);
  if (index === sceneRef.current) return;
  sceneRef.current = index;
  onLineChange(lesson.characters[index].videoSpeech);
}

function onSeekKey(event: KeyboardEvent<HTMLDivElement>, ratio: number, onSeek: (nextRatio: number) => void): void {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  const delta = event.key === "ArrowRight" ? SEEK_KEY_STEP : -SEEK_KEY_STEP;
  onSeek(ratio + delta);
}

function sceneIndexFor(elapsedMs: number, sceneMs: number, sceneCount: number): number {
  if (sceneMs <= 0 || sceneCount <= 0) return 0;
  return Math.min(sceneCount - 1, Math.floor(elapsedMs / sceneMs));
}

function sceneIndexForRatio(currentMs: number, durationMs: number, sceneCount: number): number {
  if (durationMs <= 0 || sceneCount <= 0) return 0;
  const ratio = Math.min(0.999, Math.max(0, currentMs / durationMs));
  return Math.min(sceneCount - 1, Math.floor(ratio * sceneCount));
}

function clampRatio(ratio: number): number {
  return Math.min(1, Math.max(0, ratio));
}

function formatClock(ms: number): string {
  const safe = Number.isFinite(ms) ? Math.max(0, ms) : 0;
  const totalSeconds = Math.floor(safe / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function logPlayError(error: unknown): void {
  console.error("短片无法播放", error);
}
