import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCrashDetection } from "@/contexts/CrashDetectionContext";

const COUNTDOWN_START = 10;
const FULL_TEXT = "IMPACT DETECTED — AI ANALYZING...";

export function CrashDetector() {
  const { isCrashDetected, clearCrash } = useCrashDetection();
  const insets = useSafeAreaInsets();

  const [countdown, setCountdown] = useState(COUNTDOWN_START);
  const [displayedText, setDisplayedText] = useState("");
  const [showAI, setShowAI] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  const countdownRef = useRef<ReturnType<typeof setInterval>>();
  const typewriterRef = useRef<ReturnType<typeof setInterval>>();
  const aiTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const flashOpacity = useSharedValue(0);
  const sirenRotate = useSharedValue(0);
  const ring1Scale = useSharedValue(1);
  const ring2Scale = useSharedValue(1);
  const ring3Scale = useSharedValue(1);
  const aiCardOpacity = useSharedValue(0);
  const blinkOpacity = useSharedValue(1);

  const resetState = useCallback(() => {
    setCountdown(COUNTDOWN_START);
    setDisplayedText("");
    setShowAI(false);
    setCancelled(false);
    if (countdownRef.current) clearInterval(countdownRef.current);
    if (typewriterRef.current) clearInterval(typewriterRef.current);
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (!isCrashDetected) {
      resetState();
      return;
    }

    // Flash animation: 3x red flash
    flashOpacity.value = withSequence(
      withTiming(1, { duration: 200 }),
      withTiming(0, { duration: 200 }),
      withTiming(1, { duration: 200 }),
      withTiming(0, { duration: 200 }),
      withTiming(1, { duration: 200 }),
      withTiming(0, { duration: 400 })
    );

    // Siren rotation
    sirenRotate.value = withRepeat(
      withTiming(360, { duration: 1000, easing: Easing.linear }),
      -1,
      false
    );

    // Radar rings
    ring1Scale.value = withRepeat(
      withSequence(withTiming(1, { duration: 0 }), withTiming(3, { duration: 1500 })),
      -1,
      false
    );
    ring2Scale.value = withDelay(
      500,
      withRepeat(
        withSequence(withTiming(1, { duration: 0 }), withTiming(3, { duration: 1500 })),
        -1,
        false
      )
    );
    ring3Scale.value = withDelay(
      1000,
      withRepeat(
        withSequence(withTiming(1, { duration: 0 }), withTiming(3, { duration: 1500 })),
        -1,
        false
      )
    );

    // Blink
    blinkOpacity.value = withRepeat(
      withSequence(withTiming(0, { duration: 400 }), withTiming(1, { duration: 400 })),
      -1,
      false
    );

    // Typewriter
    let charIndex = 0;
    setDisplayedText("");
    typewriterRef.current = setInterval(() => {
      charIndex++;
      setDisplayedText(FULL_TEXT.slice(0, charIndex));
      if (charIndex >= FULL_TEXT.length) {
        if (typewriterRef.current) clearInterval(typewriterRef.current);
      }
    }, 55);

    // AI popup after 2s
    aiTimeoutRef.current = setTimeout(() => {
      setShowAI(true);
      aiCardOpacity.value = withTiming(1, { duration: 400 });
    }, 2000);

    // Countdown
    setCountdown(COUNTDOWN_START);
    countdownRef.current = setInterval(() => {
      setCountdown((c) => {
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        if (c <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          clearCrash();
          resetState();
          router.push("/sos");
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (typewriterRef.current) clearInterval(typewriterRef.current);
      if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    };
  }, [isCrashDetected]);

  const flashStyle = useAnimatedStyle(() => ({ opacity: flashOpacity.value }));
  const sirenStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sirenRotate.value}deg` }],
  }));
  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: (3 - ring1Scale.value) / 2,
  }));
  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: (3 - ring2Scale.value) / 2,
  }));
  const ring3Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring3Scale.value }],
    opacity: (3 - ring3Scale.value) / 2,
  }));
  const aiCardStyle = useAnimatedStyle(() => ({ opacity: aiCardOpacity.value }));
  const blinkStyle = useAnimatedStyle(() => ({ opacity: blinkOpacity.value }));

  const handleCancel = () => {
    setCancelled(true);
    clearCrash();
    resetState();
  };

  if (!isCrashDetected) return null;

  return (
    <Modal transparent animationType="fade" statusBarTranslucent>
      <View style={[styles.overlay, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
        {/* Red flash layer */}
        <Animated.View style={[styles.flashLayer, flashStyle]} pointerEvents="none" />

        {/* Cancel button */}
        <TouchableOpacity style={styles.cancelTopBtn} onPress={handleCancel}>
          <Text style={styles.cancelTopText}>CANCEL</Text>
        </TouchableOpacity>

        {/* Radar rings */}
        <View style={styles.radarContainer} pointerEvents="none">
          <Animated.View style={[styles.ring, styles.ring1, ring1Style]} />
          <Animated.View style={[styles.ring, styles.ring2, ring2Style]} />
          <Animated.View style={[styles.ring, styles.ring3, ring3Style]} />
        </View>

        {/* Siren icon */}
        <Animated.View style={[styles.sirenWrapper, sirenStyle]}>
          <View style={styles.sirenOuter}>
            <Feather name="alert-octagon" size={40} color="#FF1744" />
          </View>
        </Animated.View>

        {/* Typewriter heading */}
        <Text style={styles.impactTitle}>{displayedText}</Text>
        <Text style={styles.impactSub}>Shake detected — verifying incident</Text>

        {/* Countdown */}
        <View style={styles.countdownBox}>
          <Text style={styles.countdownNumber}>{countdown}</Text>
          <Text style={styles.countdownLabel}>seconds until SOS</Text>
        </View>

        {/* AI card */}
        {showAI && (
          <Animated.View style={[styles.aiCard, aiCardStyle]}>
            <View style={styles.aiCardHeader}>
              <Animated.View style={[styles.blinkDot, blinkStyle]} />
              <Text style={styles.aiCardTitle}>AI Severity Analysis</Text>
            </View>
            <Text style={styles.aiCardScore}>CRITICAL</Text>
            <Text style={styles.aiCardDesc}>Head-on collision detected — trauma response recommended</Text>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}

export function SimulateCrashButton() {
  const { triggerCrash } = useCrashDetection();
  if (!__DEV__) return null;
  return (
    <TouchableOpacity style={styles.simBtn} onPress={triggerCrash}>
      <Feather name="zap" size={14} color="#FF1744" />
      <Text style={styles.simBtnText}>SIM CRASH</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0D0000",
    zIndex: 9999,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  flashLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FF1744",
    zIndex: 1,
  },
  cancelTopBtn: {
    position: "absolute",
    top: 56,
    right: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    zIndex: 10,
  },
  cancelTopText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  radarContainer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: "#FF1744",
  },
  ring1: { width: 80, height: 80 },
  ring2: { width: 80, height: 80 },
  ring3: { width: 80, height: 80 },
  sirenWrapper: {
    marginBottom: 24,
    zIndex: 2,
  },
  sirenOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: "#FF1744",
    backgroundColor: "rgba(255,23,68,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  impactTitle: {
    color: "#FF1744",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 1,
    textAlign: "center",
    marginBottom: 8,
    minHeight: 24,
    zIndex: 2,
  },
  impactSub: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 32,
    zIndex: 2,
  },
  countdownBox: {
    alignItems: "center",
    marginBottom: 24,
    zIndex: 2,
  },
  countdownNumber: {
    color: "#FF1744",
    fontSize: 72,
    fontWeight: "900",
    lineHeight: 80,
  },
  countdownLabel: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
    letterSpacing: 1,
  },
  aiCard: {
    borderWidth: 1,
    borderColor: "rgba(255,23,68,0.5)",
    backgroundColor: "rgba(229,57,53,0.08)",
    borderRadius: 12,
    padding: 16,
    alignSelf: "stretch",
    zIndex: 2,
  },
  aiCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  blinkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF1744",
  },
  aiCardTitle: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  aiCardScore: {
    color: "#FF1744",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 4,
  },
  aiCardDesc: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
    lineHeight: 18,
  },
  simBtn: {
    position: "absolute",
    bottom: 100,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,23,68,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,23,68,0.4)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    zIndex: 100,
  },
  simBtnText: {
    color: "#FF1744",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
