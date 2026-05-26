import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated as RNAnimated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";
import { useVoiceActivation } from "@/hooks/useVoiceActivation";

export function VoiceIndicator({ bottomOffset = 100 }: { bottomOffset?: number }) {
  const colors = useColors();
  const { user } = useAuth();
  const [activated, setActivated] = useState(false);
  const pulseAnim = useRef(new RNAnimated.Value(1)).current;

  const borderAnim = useSharedValue(0);

  const handleTrigger = useCallback(() => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    setActivated(true);
    borderAnim.value = withRepeat(
      withSequence(withTiming(1, { duration: 300 }), withTiming(0.4, { duration: 300 })),
      3,
      false
    );
    setTimeout(() => {
      setActivated(false);
      router.push("/sos");
    }, 1800);
  }, []);

  const { isSupported, isListening } = useVoiceActivation({
    onTrigger: handleTrigger,
    enabled: !!user,
  });

  useEffect(() => {
    if (!isListening && !activated) return;
    RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(pulseAnim, { toValue: 1.5, duration: 700, useNativeDriver: false }),
        RNAnimated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: false }),
      ])
    ).start();
    return () => {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    };
  }, [isListening, activated]);

  const pillStyle = useAnimatedStyle(() => ({
    borderColor: activated
      ? `rgba(255,23,68,${0.4 + borderAnim.value * 0.5})`
      : isListening
      ? "rgba(229,57,53,0.45)"
      : "rgba(229,57,53,0.2)",
    backgroundColor: activated
      ? "rgba(229,57,53,0.25)"
      : "rgba(13,13,26,0.88)",
  }));

  if (!user) return null;

  if (!isSupported) {
    return (
      <TouchableOpacity
        style={[styles.pill, styles.pillNative, { bottom: bottomOffset, borderColor: colors.primary + "55", backgroundColor: colors.card }]}
        onPress={handleTrigger}
        activeOpacity={0.75}
      >
        <Feather name="mic" size={14} color={colors.primary} />
        <Text style={[styles.text, { color: colors.primary }]}>Tap SOS</Text>
      </TouchableOpacity>
    );
  }

  return (
    <Animated.View style={[styles.pill, { bottom: bottomOffset }, pillStyle]}>
      <RNAnimated.View
        style={[
          styles.dot,
          {
            backgroundColor: activated ? "#FF5252" : colors.primary,
            transform: [{ scale: activated ? pulseAnim : isListening ? pulseAnim : 1 }],
            shadowColor: activated ? "#FF5252" : colors.primary,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: activated ? 0.9 : 0.5,
            shadowRadius: 4,
            elevation: activated ? 6 : 0,
          },
        ]}
      />
      <Text style={[styles.text, { color: activated ? "#fff" : isListening ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.5)" }]}>
        {activated ? "SOS Activated!" : isListening ? "Listening..." : "Voice"}
      </Text>
      {activated && <Feather name="alert-circle" size={13} color="#FF5252" />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    position: "absolute",
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 24,
    borderWidth: 1,
    zIndex: 200,
  },
  pillNative: {
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
