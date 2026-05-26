import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated as RNAnimated,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassCard } from "@/components/GlassCard";
import { SmartCityWidget } from "@/components/SmartCityWidget";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 52) / 2;

const METRICS = [
  { label: "Severity Score", value: "CRITICAL", unit: "", color: "#FF1744", icon: "alert-triangle" },
  { label: "Ambulance ETA", value: "8", unit: "min", color: "#FF9800", icon: "truck" },
  { label: "Trauma Centers", value: "3", unit: "nearby", color: "#2196F3", icon: "plus-circle" },
  { label: "Responders", value: "7", unit: "active", color: "#4CAF50", icon: "users" },
];

const TIMELINE = [
  { icon: "map-pin", text: "Location detected & shared", time: "00:00", done: true },
  { icon: "message-circle", text: "Emergency contacts notified", time: "00:03", done: true },
  { icon: "truck", text: "Ambulance dispatched", time: "00:45", done: true },
  { icon: "shield", text: "Police units alerted", time: "01:12", done: false, active: true },
  { icon: "plus-circle", text: "Trauma center on standby", time: "--:--", done: false },
];

function RadarPanel() {
  const colors = useColors();
  const ring1 = useRef(new RNAnimated.Value(0.4)).current;
  const ring2 = useRef(new RNAnimated.Value(0.4)).current;
  const ring3 = useRef(new RNAnimated.Value(0.4)).current;

  useEffect(() => {
    const animRing = (val: RNAnimated.Value, delay: number) => {
      RNAnimated.loop(
        RNAnimated.sequence([
          RNAnimated.delay(delay),
          RNAnimated.parallel([
            RNAnimated.timing(val, { toValue: 1, duration: 1500, useNativeDriver: true }),
          ]),
          RNAnimated.timing(val, { toValue: 0.4, duration: 0, useNativeDriver: true }),
        ])
      ).start();
    };
    animRing(ring1, 0);
    animRing(ring2, 500);
    animRing(ring3, 1000);
  }, []);

  return (
    <View style={styles.radarWrap}>
      <Text style={[styles.panelLabel, { color: colors.mutedForeground }]}>IMPACT RADAR</Text>
      <View style={styles.radarCenter}>
        <RNAnimated.View style={[styles.radarRing, styles.radarRing3, { borderColor: colors.primary, opacity: ring3 }]} />
        <RNAnimated.View style={[styles.radarRing, styles.radarRing2, { borderColor: colors.primary, opacity: ring2 }]} />
        <RNAnimated.View style={[styles.radarRing, styles.radarRing1, { borderColor: colors.primary, opacity: ring1 }]} />
        <View style={[styles.radarCore, { backgroundColor: colors.primary }]}>
          <Feather name="crosshair" size={18} color="#fff" />
        </View>
      </View>
      <Text style={[styles.radarSub, { color: colors.mutedForeground }]}>Signal active</Text>
    </View>
  );
}

export default function GoldenHourScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const topPad = Platform.OS === "web" ? 67 : 0;

  const MEDICAL_DATA = [
    { label: "Blood Type", value: user?.bloodGroup || "Unknown" },
    { label: "Allergies", value: user?.medicalConditions || "None on record" },
    { label: "Medications", value: "As per profile" },
    { label: "Emergency Contact", value: user?.emergencyContacts?.[0]?.name || "Not set" },
    { label: "Contact Phone", value: user?.emergencyContacts?.[0]?.phone || "—" },
    { label: "Relationship", value: user?.emergencyContacts?.[0]?.relationship || "—" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + topPad + 16, paddingBottom: insets.bottom + 40 },
        ]}
      >
        {/* Header */}
        <LinearGradient colors={["#1A0000", colors.background]} style={styles.headerGrad}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={[styles.headerIcon, { backgroundColor: colors.primary + "22", borderColor: colors.primary + "55" }]}>
              <Feather name="activity" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>Golden Hour Command</Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
              Critical response window active
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: "#FF174422", borderColor: "#FF174466" }]}>
            <View style={[styles.statusDot, { backgroundColor: "#FF1744" }]} />
            <Text style={[styles.statusText, { color: "#FF1744" }]}>EMERGENCY ACTIVE</Text>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          {/* Metric cards 2×2 */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.metricsGrid}>
            {METRICS.map((m, i) => (
              <GlassCard
                key={m.label}
                style={[styles.metricCard, { width: CARD_WIDTH }]}
                padding={16}
              >
                <View style={[styles.metricIcon, { backgroundColor: m.color + "22" }]}>
                  <Feather name={m.icon as any} size={14} color={m.color} />
                </View>
                <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>
                  {m.label.toUpperCase()}
                </Text>
                <Text style={[styles.metricValue, { color: m.color }]}>{m.value}</Text>
                {m.unit ? (
                  <Text style={[styles.metricUnit, { color: colors.mutedForeground }]}>{m.unit}</Text>
                ) : null}
              </GlassCard>
            ))}
          </Animated.View>

          {/* Radar + Timeline row */}
          <Animated.View entering={FadeInDown.delay(200)} style={styles.twoCol}>
            <GlassCard style={styles.radarCard} padding={16}>
              <RadarPanel />
            </GlassCard>

            <GlassCard style={styles.timelineCard} padding={16}>
              <Text style={[styles.panelLabel, { color: colors.mutedForeground }]}>RESPONSE TIMELINE</Text>
              <View style={styles.timeline}>
                {TIMELINE.map((step, i) => (
                  <View key={i} style={styles.timelineStep}>
                    <View style={[
                      styles.timelineIcon,
                      {
                        backgroundColor: step.done
                          ? colors.success + "22"
                          : step.active
                          ? colors.warning + "22"
                          : colors.muted,
                      },
                    ]}>
                      <Feather
                        name={step.icon as any}
                        size={12}
                        color={step.done ? colors.success : step.active ? colors.warning : colors.mutedForeground}
                      />
                    </View>
                    <View style={styles.timelineInfo}>
                      <Text style={[styles.timelineText, {
                        color: step.done ? colors.foreground : step.active ? colors.warning : colors.mutedForeground,
                        fontSize: 11,
                      }]} numberOfLines={2}>
                        {step.text}
                      </Text>
                      <Text style={[styles.timelineTime, { color: colors.mutedForeground }]}>{step.time}</Text>
                    </View>
                    {step.done && <Feather name="check" size={12} color={colors.success} />}
                    {step.active && (
                      <View style={[styles.activeDot, { backgroundColor: colors.warning }]} />
                    )}
                  </View>
                ))}
              </View>
            </GlassCard>
          </Animated.View>

          {/* Medical Snapshot */}
          <Animated.View entering={FadeInDown.delay(300)}>
            <GlassCard padding={20}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: colors.primary + "22" }]}>
                  <Feather name="user" size={14} color={colors.primary} />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Medical Snapshot</Text>
              </View>
              <View style={styles.medGrid}>
                {MEDICAL_DATA.map((item) => (
                  <View key={item.label} style={styles.medItem}>
                    <Text style={[styles.medLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                    <Text style={[styles.medValue, { color: colors.foreground }]}>{item.value}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>
          </Animated.View>

          {/* Smart City Widget */}
          <Animated.View entering={FadeInDown.delay(400)} style={{ marginTop: 0 }}>
            <SmartCityWidget />
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {},
  headerGrad: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 14,
    alignItems: "center",
  },
  backBtn: {
    alignSelf: "flex-start",
    padding: 8,
    marginBottom: 4,
  },
  headerCenter: { alignItems: "center", gap: 8 },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 22, fontWeight: "800", letterSpacing: -0.3 },
  headerSub: { fontSize: 13 },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  body: { paddingHorizontal: 20, gap: 16 },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  metricCard: { gap: 4 },
  metricIcon: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  metricLabel: { fontSize: 9, fontWeight: "700", letterSpacing: 0.8 },
  metricValue: { fontSize: 22, fontWeight: "900" },
  metricUnit: { fontSize: 11 },
  twoCol: { flexDirection: "row", gap: 12 },
  radarCard: { flex: 1 },
  timelineCard: { flex: 1 },
  panelLabel: { fontSize: 9, fontWeight: "700", letterSpacing: 1, marginBottom: 12 },
  radarWrap: { alignItems: "center", gap: 8 },
  radarCenter: {
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  radarRing: {
    position: "absolute",
    borderWidth: 1.5,
    borderRadius: 999,
  },
  radarRing1: { width: 40, height: 40 },
  radarRing2: { width: 70, height: 70 },
  radarRing3: { width: 110, height: 110 },
  radarCore: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  radarSub: { fontSize: 10, letterSpacing: 0.5 },
  timeline: { gap: 10 },
  timelineStep: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  timelineIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 1,
  },
  timelineInfo: { flex: 1 },
  timelineText: { lineHeight: 15 },
  timelineTime: { fontSize: 9, marginTop: 2 },
  activeDot: { width: 6, height: 6, borderRadius: 3, marginTop: 8 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 },
  sectionIcon: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  medGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  medItem: { width: "46%", gap: 3 },
  medLabel: { fontSize: 10, fontWeight: "600", letterSpacing: 0.3 },
  medValue: { fontSize: 13, fontWeight: "600" },
});
