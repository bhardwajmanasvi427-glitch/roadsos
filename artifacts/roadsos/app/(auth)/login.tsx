import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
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
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

type Step = "phone" | "otp";

const SIMULATED_OTP = "123456";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendCount, setResendCount] = useState(30);

  const phoneRef = useRef<TextInput>(null);
  const otpRef = useRef<TextInput>(null);

  const logoPulse = useSharedValue(1);
  const shakeX = useSharedValue(0);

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

  useEffect(() => {
    if (!otpSent) return;
    setResendCount(30);
    const id = setInterval(() => {
      setResendCount((c) => {
        if (c <= 1) { clearInterval(id); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [otpSent]);

  const shake = () => {
    shakeX.value = withSequence(
      withTiming(-8, { duration: 60 }),
      withTiming(8, { duration: 60 }),
      withTiming(-6, { duration: 60 }),
      withTiming(6, { duration: 60 }),
      withTiming(0, { duration: 60 })
    );
  };

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoPulse.value }],
  }));
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const handleSendOTP = async () => {
    setError("");
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid 10-digit number");
      shake();
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setOtpSent(true);
    setStep("otp");
    setTimeout(() => otpRef.current?.focus(), 300);
  };

  const handleVerifyOTP = async () => {
    setError("");
    if (otp.length < 6) {
      setError("Enter the 6-digit OTP");
      shake();
      return;
    }
    if (otp !== SIMULATED_OTP) {
      setError("Invalid OTP — use 123456 for demo");
      shake();
      return;
    }
    setLoading(true);
    try {
      const fullPhone = `+91-${phone}`;
      const { isReturning } = await login(fullPhone);
      if (isReturning) {
        router.replace("/(tabs)");
      } else {
        router.replace("/(auth)/profile-setup");
      }
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    try {
      const { isReturning } = await login("+91-google-demo");
      if (isReturning) {
        router.replace("/(tabs)");
      } else {
        router.replace("/(auth)/profile-setup");
      }
    } catch {
      setError("Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setStep("phone");
    setOtp("");
    setError("");
    setTimeout(() => phoneRef.current?.focus(), 300);
  };

  const handleResend = async () => {
    if (resendCount > 0) return;
    setOtpSent(false);
    setOtp("");
    await new Promise((r) => setTimeout(r, 800));
    setOtpSent(true);
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 40);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <LinearGradient colors={["#0A0A0F", "#120608", "#0A0A0F"]} style={styles.root}>
        <View style={[styles.inner, { paddingTop: topPad, paddingBottom: insets.bottom + 32 }]}>

          {/* Logo */}
          <View style={styles.logoSection}>
            <Animated.View style={logoStyle}>
              <View style={[styles.logoCircle, { borderColor: colors.primary }]}>
                <Text style={[styles.logoText, { color: colors.primary }]}>R</Text>
              </View>
            </Animated.View>
            <Text style={[styles.appName, { color: colors.foreground }]}>ROADSOS</Text>
            <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
              Emergency Assistance at Your Fingertips
            </Text>
          </View>

          {/* Card */}
          <Animated.View
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, shakeStyle]}
          >
            {step === "phone" ? (
              <Animated.View entering={FadeIn} exiting={FadeOut} key="phone-step">
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Welcome</Text>
                <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
                  Enter your phone number to get started
                </Text>

                <Text style={[styles.label, { color: colors.mutedForeground }]}>Phone Number</Text>
                <View style={[styles.phoneRow, { backgroundColor: colors.input, borderColor: colors.border }]}>
                  <Text style={[styles.prefix, { color: colors.mutedForeground }]}>+91</Text>
                  <View style={[styles.sep, { backgroundColor: colors.border }]} />
                  <TextInput
                    ref={phoneRef}
                    style={[styles.phoneInput, { color: colors.foreground }]}
                    placeholder="10-digit mobile number"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={(v) => { setPhone(v); setError(""); }}
                    maxLength={10}
                    returnKeyType="done"
                    onSubmitEditing={handleSendOTP}
                  />
                </View>

                {error ? (
                  <Animated.View entering={FadeInDown} style={styles.errorRow}>
                    <Feather name="alert-circle" size={13} color={colors.destructive} />
                    <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
                  </Animated.View>
                ) : null}

                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: colors.primary, opacity: loading ? 0.75 : 1 }]}
                  onPress={handleSendOTP}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Text style={styles.primaryBtnText}>Send OTP</Text>
                      <Feather name="arrow-right" size={18} color="#fff" />
                    </>
                  )}
                </TouchableOpacity>

                <View style={styles.dividerRow}>
                  <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                  <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>OR</Text>
                  <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                </View>

                <TouchableOpacity
                  style={[styles.googleBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
                  onPress={handleGoogleSignIn}
                  disabled={loading}
                >
                  <Feather name="globe" size={18} color={colors.foreground} />
                  <Text style={[styles.googleBtnText, { color: colors.foreground }]}>
                    Continue with Google
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            ) : (
              <Animated.View entering={FadeInDown} key="otp-step">
                <TouchableOpacity onPress={handleBack} style={styles.backRow}>
                  <Feather name="arrow-left" size={16} color={colors.mutedForeground} />
                  <Text style={[styles.backText, { color: colors.mutedForeground }]}>Back</Text>
                </TouchableOpacity>

                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Verify OTP</Text>
                <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
                  Code sent to +91-{phone}
                </Text>

                <View style={[styles.otpHint, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Feather name="info" size={13} color={colors.info} />
                  <Text style={[styles.otpHintText, { color: colors.mutedForeground }]}>
                    Demo OTP: <Text style={{ color: colors.foreground, fontWeight: "700" }}>123456</Text>
                  </Text>
                </View>

                <Text style={[styles.label, { color: colors.mutedForeground }]}>6-Digit OTP</Text>
                <TextInput
                  ref={otpRef}
                  style={[styles.otpInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
                  placeholder="• • • • • •"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="number-pad"
                  value={otp}
                  onChangeText={(v) => { setOtp(v); setError(""); }}
                  maxLength={6}
                  returnKeyType="done"
                  onSubmitEditing={handleVerifyOTP}
                />

                {error ? (
                  <Animated.View entering={FadeInDown} style={styles.errorRow}>
                    <Feather name="alert-circle" size={13} color={colors.destructive} />
                    <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
                  </Animated.View>
                ) : null}

                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: colors.primary, opacity: loading ? 0.75 : 1 }]}
                  onPress={handleVerifyOTP}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Text style={styles.primaryBtnText}>Verify & Sign In</Text>
                      <Feather name="check" size={18} color="#fff" />
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleResend}
                  style={styles.resendRow}
                  disabled={resendCount > 0}
                >
                  <Text style={[styles.resendText, { color: resendCount > 0 ? colors.mutedForeground : colors.primary }]}>
                    {resendCount > 0 ? `Resend OTP in ${resendCount}s` : "Resend OTP"}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            )}
          </Animated.View>

          <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
            By continuing, you agree to our Terms of Service{"\n"}and Privacy Policy
          </Text>
        </View>
      </LinearGradient>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  logoSection: { alignItems: "center", flex: 1, justifyContent: "center", gap: 10 },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(229,57,53,0.12)",
    marginBottom: 10,
  },
  logoText: { fontSize: 40, fontWeight: "900", letterSpacing: -2 },
  appName: { fontSize: 30, fontWeight: "900", letterSpacing: 6 },
  tagline: { fontSize: 13, textAlign: "center", lineHeight: 19 },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 20, fontWeight: "800", marginBottom: 4 },
  cardSub: { fontSize: 13, lineHeight: 18, marginBottom: 20 },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    height: 52,
    overflow: "hidden",
    marginBottom: 12,
  },
  prefix: { paddingHorizontal: 14, fontSize: 15, fontWeight: "700" },
  sep: { width: 1, height: "55%" },
  phoneInput: { flex: 1, paddingHorizontal: 14, fontSize: 16, height: "100%" },
  otpInput: {
    borderWidth: 1,
    borderRadius: 12,
    height: 56,
    paddingHorizontal: 20,
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 8,
    marginBottom: 12,
    textAlign: "center",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  errorText: { fontSize: 12, fontWeight: "500", flex: 1 },
  primaryBtn: {
    height: 52,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    elevation: 6,
    shadowColor: "#E53935",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    marginBottom: 16,
  },
  primaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 12, fontWeight: "600" },
  googleBtn: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleBtnText: { fontSize: 15, fontWeight: "600" },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 16 },
  backText: { fontSize: 13, fontWeight: "600" },
  otpHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
  },
  otpHintText: { fontSize: 12, flex: 1 },
  resendRow: { alignItems: "center", marginTop: 4 },
  resendText: { fontSize: 13, fontWeight: "600" },
  disclaimer: { fontSize: 11, textAlign: "center", lineHeight: 16 },
});
