import React, { createContext, useCallback, useContext, useState } from "react";

interface CrashDetectionContextType {
  isCrashDetected: boolean;
  triggerCrash: () => void;
  clearCrash: () => void;
}

const CrashDetectionContext = createContext<CrashDetectionContextType | null>(null);

export function CrashDetectionProvider({ children }: { children: React.ReactNode }) {
  const [isCrashDetected, setIsCrashDetected] = useState(false);
  const triggerCrash = useCallback(() => setIsCrashDetected(true), []);
  const clearCrash = useCallback(() => setIsCrashDetected(false), []);
  return (
    <CrashDetectionContext.Provider value={{ isCrashDetected, triggerCrash, clearCrash }}>
      {children}
    </CrashDetectionContext.Provider>
  );
}

export function useCrashDetection() {
  const ctx = useContext(CrashDetectionContext);
  if (!ctx) throw new Error("useCrashDetection must be inside CrashDetectionProvider");
  return ctx;
}
