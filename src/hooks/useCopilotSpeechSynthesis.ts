import { useCallback, useEffect, useRef, useState } from "react";

/** Prefer Enhanced / Premium voices — e.g. Daniel (Enhanced) on macOS. */
function voiceQualityScore(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  let score = 0;

  if (name.includes("enhanced")) score += 100;
  if (name.includes("premium")) score += 80;
  if (name.includes("neural")) score += 80;
  if (name.includes("natural")) score += 40;
  if (name.includes("daniel")) score += 30;
  if (name.includes("serena")) score += 20;

  if (name.includes("compact")) score -= 50;
  if (name.includes("basic")) score -= 30;

  if (voice.localService) score += 5;

  return score;
}

function pickBestVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const enGb = voices.filter((voice) => voice.lang.toLowerCase().startsWith("en-gb"));
  const pool = enGb.length > 0
    ? enGb
    : voices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));

  if (pool.length === 0) return undefined;

  return pool.reduce((best, voice) =>
    (voiceQualityScore(voice) > voiceQualityScore(best) ? voice : best),
  );
}

type UseCopilotSpeechSynthesis = {
  isSupported: boolean;
  /** Speaking or paused mid-utterance */
  isPlaying: boolean;
  isPaused: boolean;
  togglePlayback: () => void;
  stop: () => void;
};

/**
 * Read text aloud with the browser Web Speech API — free, no API keys.
 * PROTOTYPE: replace with a neural TTS endpoint if stakeholders need higher fidelity.
 */
export function useCopilotSpeechSynthesis(text: string): UseCopilotSpeechSynthesis {
  const isSupported =
    typeof window !== "undefined" && typeof window.speechSynthesis !== "undefined";

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const textRef = useRef(text);
  textRef.current = text;

  useEffect(() => {
    if (!isSupported) return;

    const syncVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };

    syncVoices();
    window.speechSynthesis.addEventListener("voiceschanged", syncVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", syncVoices);
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, [isSupported]);

  const speak = useCallback(() => {
    if (!isSupported) return;

    const spokenText = textRef.current.trim();
    if (!spokenText) return;

    window.speechSynthesis.cancel();

    // Voices can load async after download — always refresh right before speak.
    const availableVoices = window.speechSynthesis.getVoices();
    if (availableVoices.length > 0) {
      voicesRef.current = availableVoices;
    }

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = "en-GB";
    utterance.rate = 0.98;

    const voice = pickBestVoice(voicesRef.current);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  }, [isSupported]);

  const togglePlayback = useCallback(() => {
    if (!isSupported) return;

    if (!isPlaying) {
      speak();
      return;
    }

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.pause();
    setIsPaused(true);
  }, [isPlaying, isSupported, speak]);

  useEffect(() => () => stop(), [text, stop]);

  return { isSupported, isPlaying, isPaused, togglePlayback, stop };
}
