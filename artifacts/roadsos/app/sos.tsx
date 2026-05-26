import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated as RNAnimated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

type SOSState = "countdown" | "triggered" | "cancelled";

export default function SOSScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [sosState, setSOSState] = useState<SOSState>("countdown");
  const [countdown, setCountdown] = useState(5);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const countdownRef = useRef<ReturnType<typeof setInterval>>();
  const elapsedRef = useRef<ReturnType<typeof setInterval>>();
  const triggeredAt = useRef<Date | null>(null);

  const pulse = useSharedValue(1);
  const countScale = useSharedValue(1);
  const bgOpacity = useSharedValue(0);

  useEffect(() => {
    bgOpacity.value = withTiming(1, { duration: 300 });
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    countdownRef.current = setInterval(() => {
      setCountdown((c) => {
        countScale.value = withSequence(
          withTiming(1.3, { duration: 150 }),
          withTiming(1, { duration: 150 })
        );
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        if (c <= 1) {
          triggerSOS();
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (elapsedRef.current) clearInterval(elapsedRef.current);
    };
  }, []);

  const triggerSOS = () => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    triggeredAt.current = new Date();
    setSOSState("triggered");
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Vibration.vibrate([0, 500, 200, 500]);
    }
    elapsedRef.current = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
  };

  const handleCancel = () => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    if (elapsedRef.current) clearInterval(elapsedRef.current);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSOSState("cancelled");
    setTimeout(() => router.back(), 1200);
  };

  const handleResolve = () => {
    if (elapsedRef.current) clearInterval(elapsedRef.current);
    router.back();
  };

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));
  const countScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: countScale.value }],
  }));

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const topPad = Platform.OS === "web" ? 67 : 0;

  if (sosState === "cancelled") {
    return (
      <LinearGradient colors={["#0A0A0F", "#120608"]} style={styles.container}>
        <View style={[styles.center, { paddingTop: insets.top + topPad }]}>
          <View style={[styles.statusIcon, { backgroundColor: "#4CAF5022" }]}>
            <Feather name="check" size={40} color="#4CAF50" />
          </View>
          <Text style={styles.cancelTitle}>SOS Cancelled</Text>
          <Text style={styles.cancelSub}>You are safe. Returning...</Text>
        </View>
      </LinearGradient>
    );
  }

  if (sosState === "triggered") {
    return (
      <LinearGradient colors={["#1A0000", "#0D0000", "#1A0000"]} style={styles.container}>
        <View
          style={[
            styles.triggeredContent,
            { paddingTop: insets.top + topPad, paddingBottom: insets.bottom + 40 },
          ]}
        >
          <View style={styles.triggeredHeader}>
            <View style={[styles.liveDot, { backgroundColor: "#FF1744" }]} />
            <Text style={styles.liveText}>EMERGENCY ACTIVE</Text>
          </View>

          <Animated.View style={pulseStyle}>
            <View style={[styles.sosCircleLarge, { borderColor: "#FF1744" }]}>
              <Text style={styles.sosCircleText}>SOS</Text>
              <Text style={styles.sosCircleSub}>SENT</Text>
            </View>
          </Animated.View>

          <Text style={styles.elapsedLabel}>Emergency active for</Text>
          <Text style={styles.elapsedTime}>{formatElapsed(elapsedSeconds)}</Text>

          <View style={styles.actionList}>
            <ActionItem
              icon="message-circle"
              text={`SMS sent to ${user?.emergencyContacts?.length || 0} contacts`}
              done
            />
            <ActionItem icon="phone" text="Calling nearest hospital..." done />
            <ActionItem icon="map-pin" text="Location shared: New Delhi, India" done />
            <ActionItem icon="alert-triangle" text="Authorities notified" done />
          </View>

          <TouchableOpacity onPress={handleResolve} style={styles.resolveBtn}>
            <Feather name="check-circle" size={18} color="#4CAF50" />
            <Text style={[styles.resolveBtnText, { color: "#4CAF50" }]}>
              Mark as Resolved
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={["#1A0000", "#0D0000", "#12000A"]} style={styles.container}>
      <View
        style={[
          styles.content,
          { paddingTop: insets.top + topPad + 20, paddingBottom: insets.bottom + 40 },
        ]}
      >
        {/* Close */}
        <TouchableOpacity onPress={handleCancel} style={styles.closeBtn}>
          <Feather name="x" size={24} color="rgba(255,255,255,0.6)" />
        </TouchableOpacity>

        <View style={styles.warningBadge}>
          <Feather name="alert-triangle" size={14} color="#FF1744" />
          <Text style={styles.warningText}>EMERGENCY MODE</Text>
        </View>

        <Animated.View style={[styles.countdownContainer, pulseStyle]}>
          <View style={styles.countdownOuter}>
            <View style={styles.countdownInner}>
              <Animated.Text style={[styles.countdownNumber, countScaleStyle]}>
                {countdown}
              </Animated.Text>
            </View>
          </View>
        </Animated.View>

        <Text style={styles.triggerLabel}>Triggering in {countdown} seconds</Text>
        <Text style={styles.triggerSub}>
          SOS will notify your emergency contacts{"\n"}and call the nearest hospital
        </Text>

        <View style={styles.actionsPreview}>
          <PreviewAction icon="message-circle" text={`Alert ${user?.emergencyContacts?.length || 0} contacts`} />
          <PreviewAction icon="phone" text="Call nearest hospital" />
          <PreviewAction icon="map-pin" text="Share GPS location" />
        </View>

        <TouchableOpacity onPress={handleCancel} style={styles.cancelBtn}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={triggerSOS} style={styles.triggerNowBtn}>
          <Feather name="zap" size={16} color="#FF1744" />
          <Text style={styles.triggerNowText}>Trigger Now</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

function ActionItem({ icon, text, done }: { icon: string; text: string; done?: boolean }) {
  return (
    <View style={styles.actionItem}>
      <View style={[styles.actionIcon, { backgroundColor: done ? "#4CAF5022" : "#33333333" }]}>
        <Feather name={icon as any} size={14} color={done ? "#4CAF50" : "#666"} />
      </View>
      <Text style={[styles.actionText, { color: done ? "#ccc" : "#666" }]}>{text}</Text>
      {done && <Feather name="check" size={14} color="#4CAF50" />}
    </View>
  );
}

function PreviewAction({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.previewAction}>
      <Feather name={icon as any} size={14} color="rgba(255,255,255,0.5)" />
      <Text style={styles.previewActionText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, alignItems: "center", paddingHorizontal: 24 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  closeBtn: {
    alignSelf: "flex-end",
    padding: 8,
    marginBottom: 8,
  },
  warningBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 23, 68, 0.15)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,23,68,0.4)",
    marginBottom: 32,
  },
  warningText: {
    color: "#FF1744",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 2,
  },
  countdownContainer: { marginBottom: 24 },
  countdownOuter: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 3,
    borderColor: "rgba(255,23,68,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  countdownInner: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: "#FF1744",
    backgroundColor: "rgba(255,23,68,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  countdownNumber: {
    fontSize: 64,
    fontWeight: "900",
    color: "#FF1744",
    lineHeight: 70,
  },
  triggerLabel: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  triggerSub: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 28,
  },
  actionsPreview: {
    gap: 10,
    marginBottom: 36,
    alignSelf: "stretch",
    paddingHorizontal: 10,
  },
  previewAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  previewActionText: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 13,
  },
  cancelBtn: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    marginBottom: 12,
  },
  cancelBtnText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 16,
    fontWeight: "600",
  },
  triggerNowBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  triggerNowText: {
    color: "#FF1744",
    fontSize: 14,
    fontWeight: "700",
  },
  triggeredContent: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
  },
  triggeredHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 28,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  liveText: {
    color: "#FF1744",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2,
  },
  sosCircleLarge: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,23,68,0.12)",
    marginBottom: 24,
  },
  sosCircleText: {
    color: "#FF1744",
    fontSize: 42,
    fontWeight: "900",
    letterSpacing: 4,
  },
  sosCircleSub: {
    color: "rgba(255,23,68,0.6)",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 3,
  },
  elapsedLabel: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
    marginBottom: 6,
  },
  elapsedTime: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "200",
    letterSpacing: 4,
    marginBottom: 32,
  },
  actionList: {
    gap: 12,
    alignSelf: "stretch",
    marginBottom: 32,
  },
  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  actionIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: { flex: 1, fontSize: 14 },
  resolveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#4CAF5055",
    backgroundColor: "rgba(76,175,80,0.1)",
  },
  resolveBtnText: { fontSize: 15, fontWeight: "700" },
  statusIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  cancelTitle: { color: "#fff", fontSize: 22, fontWeight: "700" },
  cancelSub: { color: "rgba(255,255,255,0.5)", fontSize: 14 },
});
