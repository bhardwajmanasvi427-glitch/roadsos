import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassCard } from "@/components/GlassCard";
import { SOSButton } from "@/components/SOSButton";
import { useAuth } from "@/contexts/AuthContext";
import { mockServices, serviceTypeConfig, ServiceType } from "@/data/mockServices";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");

const SERVICE_TYPES: ServiceType[] = ["hospital", "police", "ambulance", "towing", "puncture"];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getServiceCount = (type: ServiceType) =>
    mockServices.filter((s) => s.type === type && s.isOpen).length;

  const getGreeting = () => {
    const h = currentTime.getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const topPad = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 180 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <LinearGradient
          colors={["#120608", colors.background]}
          style={[styles.headerGrad, { paddingTop: insets.top + topPad + 16 }]}
        >
          <View style={styles.headerRow}>
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={14} color={colors.primary} />
              <Text style={[styles.locationText, { color: colors.mutedForeground }]}>
                New Delhi, India
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/profile")}
              style={[styles.avatar, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.avatarText}>
                {user?.name ? user.name[0].toUpperCase() : "?"}
              </Text>
            </TouchableOpacity>
          </View>

          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              {getGreeting()}
            </Text>
            <Text style={[styles.userName, { color: colors.foreground }]}>
              {user?.name || "Driver"}
            </Text>
          </Animated.View>

          {/* Alert strip */}
          <Animated.View entering={FadeInDown.delay(200)}>
            <GlassCard style={[styles.alertStrip, { borderColor: colors.primary + "44" }]} padding={12}>
              <View style={styles.alertRow}>
                <View style={[styles.alertDot, { backgroundColor: colors.success }]} />
                <Text style={[styles.alertText, { color: colors.foreground }]}>
                  All emergency services active
                </Text>
                <Text style={[styles.alertTime, { color: colors.mutedForeground }]}>
                  {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </Text>
              </View>
            </GlassCard>
          </Animated.View>
        </LinearGradient>

        {/* Services Section */}
        <Animated.View entering={FadeInDown.delay(300)} style={styles.sectionPad}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Nearby Services
            </Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/map")}>
              <Text style={[styles.viewAll, { color: colors.primary }]}>View all</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.serviceScroll}
          >
            {SERVICE_TYPES.map((type, i) => {
              const config = serviceTypeConfig[type];
              const count = getServiceCount(type);
              return (
                <Animated.View key={type} entering={FadeInDown.delay(350 + i * 60)}>
                  <TouchableOpacity
                    style={[
                      styles.serviceChip,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        borderRadius: colors.radius,
                      },
                    ]}
                    onPress={() => router.push("/(tabs)/map")}
                  >
                    <View style={[styles.serviceIconCircle, { backgroundColor: config.color + "22" }]}>
                      <Feather name={config.icon as any} size={20} color={config.color} />
                    </View>
                    <Text style={[styles.serviceLabel, { color: colors.foreground }]}>
                      {config.label}
                    </Text>
                    <View style={[styles.serviceBadge, { backgroundColor: config.color }]}>
                      <Text style={styles.serviceBadgeText}>{count}</Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View entering={FadeInDown.delay(450)} style={styles.sectionPad}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 14 }]}>
            Quick Actions
          </Text>
          <View style={styles.quickGrid}>
            <QuickActionCard
              icon="message-circle"
              label="AI Chat"
              sub="Emergency guidance"
              color={colors.info}
              onPress={() => router.push("/(tabs)/chat")}
              colors={colors}
            />
            <QuickActionCard
              icon="map"
              label="Find Services"
              sub="Nearby help"
              color={colors.success}
              onPress={() => router.push("/(tabs)/map")}
              colors={colors}
            />
            <QuickActionCard
              icon="phone-call"
              label="Call 112"
              sub="National emergency"
              color={colors.warning}
              onPress={() => {}}
              colors={colors}
            />
            <QuickActionCard
              icon="user"
              label="My Profile"
              sub="Medical info"
              color={colors.primary}
              onPress={() => router.push("/(tabs)/profile")}
              colors={colors}
            />
          </View>
        </Animated.View>

        {/* Recent Incidents */}
        <Animated.View entering={FadeInDown.delay(550)} style={styles.sectionPad}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 14 }]}>
            Nearest Open Services
          </Text>
          {mockServices
            .filter((s) => s.isOpen)
            .slice(0, 3)
            .map((s, i) => {
              const config = serviceTypeConfig[s.type];
              return (
                <Animated.View key={s.id} entering={FadeInDown.delay(600 + i * 60)}>
                  <TouchableOpacity
                    onPress={() => router.push("/(tabs)/map")}
                    style={[
                      styles.nearbyItem,
                      { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
                    ]}
                  >
                    <View style={[styles.nearbyIcon, { backgroundColor: config.color + "22" }]}>
                      <Feather name={config.icon as any} size={18} color={config.color} />
                    </View>
                    <View style={styles.nearbyInfo}>
                      <Text style={[styles.nearbyName, { color: colors.foreground }]}>{s.name}</Text>
                      <Text style={[styles.nearbyMeta, { color: colors.mutedForeground }]}>
                        {s.distance} • ★ {s.rating}
                      </Text>
                    </View>
                    <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
        </Animated.View>
      </ScrollView>

      {/* Floating SOS Button */}
      <Animated.View
        entering={FadeInUp.delay(200).springify()}
        style={[
          styles.sosFab,
          { bottom: insets.bottom + (Platform.OS === "web" ? 118 : 90) },
        ]}
      >
        <SOSButton onPress={() => router.push("/sos")} size={72} />
      </Animated.View>
    </View>
  );
}

function QuickActionCard({
  icon,
  label,
  sub,
  color,
  onPress,
  colors,
}: {
  icon: string;
  label: string;
  sub: string;
  color: string;
  onPress: () => void;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.quickCard,
        { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
      ]}
    >
      <View style={[styles.quickIconCircle, { backgroundColor: color + "22" }]}>
        <Feather name={icon as any} size={20} color={color} />
      </View>
      <Text style={[styles.quickLabel, { color: colors.foreground }]}>{label}</Text>
      <Text style={[styles.quickSub, { color: colors.mutedForeground }]}>{sub}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {},
  headerGrad: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  locationText: { fontSize: 13, fontWeight: "500" },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  greeting: { fontSize: 13, marginBottom: 2 },
  userName: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  alertStrip: { marginTop: 4 },
  alertRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  alertDot: { width: 8, height: 8, borderRadius: 4 },
  alertText: { flex: 1, fontSize: 13, fontWeight: "500" },
  alertTime: { fontSize: 12 },
  sectionPad: { paddingHorizontal: 20, marginTop: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontWeight: "700" },
  viewAll: { fontSize: 13, fontWeight: "600" },
  serviceScroll: { gap: 10, paddingRight: 20 },
  serviceChip: {
    width: 90,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderWidth: 1,
    alignItems: "center",
    gap: 8,
  },
  serviceIconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  serviceLabel: { fontSize: 11, fontWeight: "600", textAlign: "center" },
  serviceBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: "center",
  },
  serviceBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickCard: {
    width: (width - 50) / 2,
    padding: 14,
    borderWidth: 1,
    gap: 6,
  },
  quickIconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  quickLabel: { fontSize: 14, fontWeight: "700", marginTop: 2 },
  quickSub: { fontSize: 11 },
  nearbyItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  nearbyIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  nearbyInfo: { flex: 1 },
  nearbyName: { fontSize: 14, fontWeight: "600" },
  nearbyMeta: { fontSize: 12, marginTop: 2 },
  sosFab: {
    position: "absolute",
    alignSelf: "center",
    left: 0,
    right: 0,
    alignItems: "center",
  },
});
