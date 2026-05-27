import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";

const TRIGGER_WORDS = ["sos", "help", "help me", "emergency", "bachao", "madad"];

interface UseVoiceActivationOptions {
  onTrigger: () => void;
  enabled?: boolean;
}

interface UseVoiceActivationResult {
  isSupported: boolean;
  isListening: boolean;
  transcript: string;
}

function canUseSpeechAPI(): boolean {
  if (Platform.OS !== "web") return false;
  if (typeof window === "undefined") return false;
  // Web Speech API requires Google's network — it never works inside an iframe
  // (Replit preview, embedded widgets, etc). Detect and skip early.
  try {
    if (window.self !== window.top) return false;
  } catch {
    // Cross-origin iframe — cannot access window.top, so we're definitely in one
    return false;
  }
  return "SpeechRecognition" in window || "webkitSpeechRecognition" in window;
}

export function useVoiceActivation({
  onTrigger,
  enabled = true,
}: UseVoiceActivationOptions): UseVoiceActivationResult {
  const [isListening, setIsListening] = useState(false);
  const [isSupported] = useState(canUseSpeechAPI);
  const [transcript, setTranscript] = useState("");

  const triggeredRef   = useRef(false);
  const disabledRef    = useRef(false);
  const recognitionRef = useRef<any>(null);
  const retryTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopRecognition = useCallback(() => {
    disabledRef.current = true;
    if (retryTimerRef.current) { clearTimeout(retryTimerRef.current); retryTimerRef.current = null; }
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const checkTranscript = useCallback((text: string) => {
    if (triggeredRef.current) return;
    const matched = TRIGGER_WORDS.some((w) => text.toLowerCase().includes(w));
    if (matched) {
      triggeredRef.current = true;
      setTranscript("");
      onTrigger();
      setTimeout(() => { triggeredRef.current = false; }, 10_000);
    }
  }, [onTrigger]);

  useEffect(() => {
    if (!isSupported || !enabled) return;

    const SpeechClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechClass();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-IN";
    recognitionRef.current = rec;
    disabledRef.current = false;

    rec.onstart = () => setIsListening(true);

    rec.onresult = (event: any) => {
      const text = Array.from(event.results as any[])
        .map((r: any) => r[0].transcript).join(" ");
      setTranscript(text);
      checkTranscript(text);
    };

    rec.onerror = () => stopRecognition();

    rec.onend = () => {
      setIsListening(false);
      if (disabledRef.current || triggeredRef.current) return;
      retryTimerRef.current = setTimeout(() => {
        if (!disabledRef.current && recognitionRef.current) {
          try { recognitionRef.current.start(); } catch {}
        }
      }, 3_000);
    };

    try { rec.start(); } catch { stopRecognition(); }

    return () => stopRecognition();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSupported, enabled]);

  return { isSupported, isListening, transcript };
}
