import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";

interface SOSContextType {
  isSOSActive: boolean;
  activateSOS: () => void;
  deactivateSOS: () => void;
  shakeEnabled: boolean;
  setShakeEnabled: (enabled: boolean) => void;
}

const SOSContext = createContext<SOSContextType | null>(null);

const SHAKE_THRESHOLD = 2.5;
const SHAKE_COOLDOWN_MS = 3000;

export function SOSProvider({ children }: { children: React.ReactNode }) {
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [shakeEnabled, setShakeEnabled] = useState(true);
  const lastShakeTime = useRef(0);

  const activateSOS = useCallback(() => {
    setIsSOSActive(true);
  }, []);

  const deactivateSOS = useCallback(() => {
    setIsSOSActive(false);
  }, []);

  useEffect(() => {
    if (!shakeEnabled || Platform.OS === "web") return;

    let cleanup: (() => void) | undefined;

    const setupAccelerometer = async () => {
      try {
        const { Accelerometer } = await import("expo-sensors");
        Accelerometer.setUpdateInterval(200);
        const sub = Accelerometer.addListener(({ x, y, z }) => {
          const magnitude = Math.sqrt(x * x + y * y + z * z);
          const now = Date.now();
          if (
            magnitude > SHAKE_THRESHOLD &&
            now - lastShakeTime.current > SHAKE_COOLDOWN_MS
          ) {
            lastShakeTime.current = now;
            setIsSOSActive(true);
          }
        });
        cleanup = () => sub.remove();
      } catch {
        // Sensors not available on this platform
      }
    };

    setupAccelerometer();

    return () => {
      if (cleanup) cleanup();
    };
  }, [shakeEnabled]);

  return (
    <SOSContext.Provider
      value={{ isSOSActive, activateSOS, deactivateSOS, shakeEnabled, setShakeEnabled }}
    >
      {children}
    </SOSContext.Provider>
  );
}

export function useSOS() {
  const ctx = useContext(SOSContext);
  if (!ctx) throw new Error("useSOS must be used within SOSProvider");
  return ctx;
}
