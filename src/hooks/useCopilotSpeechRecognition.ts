import { useCallback, useEffect, useRef, useState } from "react";

/** Minimal typings — Web Speech API is not in all TS DOM libs */
type SpeechRecognitionAlternative = { transcript: string };
type SpeechRecognitionResult = {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
  length: number;
};
type SpeechRecognitionResultList = {
  length: number;
  [index: number]: SpeechRecognitionResult;
};
type SpeechRecognitionEventLike = {
  results: SpeechRecognitionResultList;
};
type SpeechRecognitionErrorLike = { error: string };

export type CopilotSpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionCtor = new () => CopilotSpeechRecognition;

/** Web Speech API constructor (Chrome/Edge: webkitSpeechRecognition). */
export function getSpeechRecognitionConstructor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as Window &
    typeof globalThis & {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

type UseCopilotSpeechRecognition = {
  isSupported: boolean;
  isListening: boolean;
  toggleListening: () => void;
};

/**
 * Toggle dictation: feeds recognised speech into setQuestion while preserving any
 * text that was in the field when listening started (voiceBase).
 */
export function useCopilotSpeechRecognition(
  question: string,
  setQuestion: (value: string) => void
): UseCopilotSpeechRecognition {
  const SR = getSpeechRecognitionConstructor();
  const isSupported = SR != null;

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<CopilotSpeechRecognition | null>(null);
  /** Text in the field when the current listening session started */
  const voiceBaseRef = useRef("");
  const listeningRef = useRef(false);
  const questionRef = useRef(question);
  questionRef.current = question;

  const stopListening = useCallback(() => {
    listeningRef.current = false;
    const r = recognitionRef.current;
    recognitionRef.current = null;
    if (r) {
      r.onend = null;
      try {
        r.stop();
      } catch {
        /* already stopped */
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (!SR) return;

    voiceBaseRef.current = questionRef.current;
    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang =
      typeof navigator !== "undefined" && navigator.language ? navigator.language : "en-GB";

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let segment = "";
      for (let i = 0; i < event.results.length; i++) {
        segment += event.results[i][0].transcript;
      }
      setQuestion(voiceBaseRef.current + segment);
    };

    recognition.onerror = (event: SpeechRecognitionErrorLike) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        listeningRef.current = false;
        recognitionRef.current = null;
        setIsListening(false);
      }
    };

    // Browsers may end the session after a pause; restart while the user still wants to dictate
    recognition.onend = () => {
      if (!listeningRef.current) return;
      const r = recognitionRef.current;
      if (!r) return;
      try {
        r.start();
      } catch {
        listeningRef.current = false;
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;
    listeningRef.current = true;
    setIsListening(true);

    try {
      recognition.start();
    } catch {
      listeningRef.current = false;
      setIsListening(false);
      recognitionRef.current = null;
    }
  }, [SR, setQuestion]);

  const toggleListening = useCallback(() => {
    if (!isSupported) return;
    if (listeningRef.current) {
      stopListening();
    } else {
      startListening();
    }
  }, [isSupported, startListening, stopListening]);

  useEffect(() => {
    return () => {
      listeningRef.current = false;
      const r = recognitionRef.current;
      recognitionRef.current = null;
      if (r) {
        r.onend = null;
        try {
          r.stop();
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  return { isSupported, isListening, toggleListening };
}
