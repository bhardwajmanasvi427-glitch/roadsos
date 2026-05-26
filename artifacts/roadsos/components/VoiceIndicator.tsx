import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated as RNAnimated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";

import { useColors } from "@/hooks/useColors";

export function VoiceIndicator({ bottomOffset = 90 }: { bottomOffset?: number }) {
  const colors = useColors();
  const [isListening, setIsListening] = useState(false);
  const pulseAnim = useRef(new RNAnimated.Value(1)).current;
  const pulseOpacity = useRef(new RNAnimated.Value(0)).current;

  useEffect(() => {
    if (isListening) {
      RNAnimated.loop(
        RNAnimated.parallel([
          RNAnimated.sequence([
            RNAnimated.timing(pulseAnim, { toValue: 1.6, duration: 600, useNativeDriver: true }),
            RNAnimated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
          ]),
          RNAnimated.sequence([
            RNAnimated.timing(pulseOpacity, { toValue: 0.4, duration: 600, useNativeDriver: true }),
            RNAnimated.timing(pulseOpacity, { toValue: 0, duration: 600, useNativeDriver: true }),
          ]),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
      pulseOpacity.setValue(0);
    }
  }, [isListening]);

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsListening((v) => !v);
    if (!isListening) {
      setTimeout(() => setIsListening(false), 5000);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[styles.pill, { bottom: bottomOffset, backgroundColor: colors.card, borderColor: isListening ? colors.primary : colors.border }]}
      activeOpacity={0.8}
    >
      <RNAnimated.View
        style={[
          styles.pulseRing,
          {
            borderColor: colors.primary,
            transform: [{ scale: pulseAnim }],
            opacity: pulseOpacity,
          },
        ]}
        pointerEvents="none"
      />
      <Feather
        name="mic"
        size={16}
        color={isListening ? colors.primary : colors.mutedForeground}
      />
      <Text
        style={[
          styles.pillText,
          { color: isListening ? colors.primary : colors.mutedForeground },
        ]}
      >
        {isListening ? "Listening..." : "Voice"}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: {
    position: "absolute",
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 24,
    borderWidth: 1,
    zIndex: 200,
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  pillText: {
    fontSize: 12,
    fontWeight: "600",
  },
  pulseRing: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignSelf: "center",
  },
});
