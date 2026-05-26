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

export function useVoiceActivation({
  onTrigger,
  enabled = true,
}: UseVoiceActivationOptions): UseVoiceActivationResult {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const triggered = useRef(false);
  const recognitionRef = useRef<any>(null);

  const isSupported =
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const checkTranscript = useCallback(
    (text: string) => {
      if (triggered.current) return;
      const lower = text.toLowerCase();
      const matched = TRIGGER_WORDS.some((word) => lower.includes(word));
      if (matched) {
        triggered.current = true;
        setTranscript("");
        onTrigger();
        setTimeout(() => {
          triggered.current = false;
        }, 10000);
      }
    },
    [onTrigger]
  );

  useEffect(() => {
    if (!isSupported || !enabled) return;

    const SpeechRecognitionClass =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    const recognition = new SpeechRecognitionClass();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
      setIsListening(false);
      if (!triggered.current && enabled) {
        try {
          recognition.start();
        } catch {}
      }
    };

    recognition.onresult = (event: any) => {
      const text = Array.from(event.results as any[])
        .map((r: any) => r[0].transcript)
        .join(" ");
      setTranscript(text);
      checkTranscript(text);
    };

    recognition.onerror = (event: any) => {
      if (event.error !== "no-speech" && event.error !== "aborted") {
        console.warn("[VoiceActivation] Error:", event.error);
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch (err) {
      console.warn("[VoiceActivation] Could not start mic:", err);
    }

    return () => {
      try {
        recognition.stop();
      } catch {}
      recognitionRef.current = null;
      setIsListening(false);
    };
  }, [isSupported, enabled, checkTranscript]);

  return { isSupported, isListening, transcript };
}
