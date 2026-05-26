import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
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

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const logoScale = useSharedValue(1);
  const logoPulse = useSharedValue(1);

  useEffect(() => {
    logoPulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoPulse.value * logoScale.value }],
  }));

  const handleContinue = async () => {
    if (phone.length < 10) {
      Alert.alert("Invalid Number", "Please enter a valid phone number");
      return;
    }
    setLoading(true);
    try {
      await login(phone);
      router.replace("/(auth)/profile-setup");
    } catch {
      Alert.alert("Error", "Failed to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    await login("+91-99999-00001");
    router.replace("/(auth)/profile-setup");
    setLoading(false);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <LinearGradient
        colors={["#0A0A0F", "#120608", "#0A0A0F"]}
        style={styles.container}
      >
        <View
          style={[
            styles.inner,
            { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 40), paddingBottom: insets.bottom + 32 },
          ]}
        >
          <View style={styles.logoSection}>
            <Animated.View style={[styles.logoRing, logoStyle]}>
              <View style={[styles.logoCircle, { borderColor: colors.primary }]}>
                <Text style={[styles.logoText, { color: colors.primary }]}>R</Text>
              </View>
            </Animated.View>
            <Text style={[styles.appName, { color: colors.foreground }]}>ROADSOS</Text>
            <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
              Emergency Assistance at Your Fingertips
            </Text>
          </View>

          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.formSection}
          >
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.inputPrefix, { color: colors.mutedForeground }]}>+91</Text>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <TextInput
                ref={inputRef}
                style={[styles.input, { color: colors.foreground }]}
                placeholder="Phone number"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                maxLength={10}
              />
            </View>

            <TouchableOpacity
              style={[styles.continueBtn, { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }]}
              onPress={handleContinue}
              disabled={loading}
            >
              {loading ? (
                <Text style={styles.continueBtnText}>Please wait...</Text>
              ) : (
                <>
                  <Text style={styles.continueBtnText}>Continue</Text>
                  <Feather name="arrow-right" size={18} color="#fff" />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.orRow}>
              <View style={[styles.orLine, { backgroundColor: colors.border }]} />
              <Text style={[styles.orText, { color: colors.mutedForeground }]}>OR</Text>
              <View style={[styles.orLine, { backgroundColor: colors.border }]} />
            </View>

            <TouchableOpacity
              style={[styles.googleBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
              onPress={handleGoogleSignIn}
              disabled={loading}
            >
              <Feather name="globe" size={18} color={colors.foreground} />
              <Text style={[styles.googleBtnText, { color: colors.foreground }]}>
                Continue with Google
              </Text>
            </TouchableOpacity>
          </KeyboardAvoidingView>

          <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
            By continuing, you agree to our Terms of Service{"\n"}and Privacy Policy
          </Text>
        </View>
      </LinearGradient>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "space-between",
  },
  logoSection: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  logoRing: {
    marginBottom: 20,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(229,57,53,0.12)",
  },
  logoText: {
    fontSize: 40,
    fontWeight: "900",
    letterSpacing: -2,
  },
  appName: {
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: 6,
    marginBottom: 10,
  },
  tagline: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  formSection: {
    gap: 14,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
    height: 52,
  },
  inputPrefix: {
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: "600",
  },
  divider: {
    width: 1,
    height: "60%",
  },
  input: {
    flex: 1,
    height: "100%",
    paddingHorizontal: 14,
    fontSize: 16,
  },
  continueBtn: {
    height: 52,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    elevation: 6,
    shadowColor: "#E53935",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  continueBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  orLine: {
    flex: 1,
    height: 1,
  },
  orText: {
    fontSize: 12,
    fontWeight: "600",
  },
  googleBtn: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleBtnText: {
    fontSize: 15,
    fontWeight: "600",
  },
  disclaimer: {
    fontSize: 11,
    textAlign: "center",
    lineHeight: 16,
    marginTop: 16,
  },
});
