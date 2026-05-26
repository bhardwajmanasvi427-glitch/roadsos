import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated as RNAnimated,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { useColors } from "@/hooks/useColors";

const GRID_SIZE = 4;
const TRAFFIC_COLORS = ["#4CAF50", "#4CAF50", "#FF9800", "#FF9800", "#F44336"];

function randomTrafficColor() {
  return TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)];
}

const TICKER_ITEMS = [
  { dot: "#4CAF50", text: "Ring Road: Clear — Avg speed 72 km/h" },
  { dot: "#FF9800", text: "NH-48: Moderate congestion near Gurgaon toll" },
  { dot: "#F44336", text: "Connaught Place: Heavy traffic — avoid 2 km" },
  { dot: "#4CAF50", text: "DND Flyway: Clear — 18 min to Noida" },
  { dot: "#2196F3", text: "ROADSOS AI: 3 emergency routes pre-cleared" },
  { dot: "#FF9800", text: "Outer Ring Road: Signal failure at km 14.2" },
];

export function SmartCityWidget() {
  const colors = useColors();
  const [grid] = useState(() =>
    Array.from({ length: GRID_SIZE * GRID_SIZE }, randomTrafficColor)
  );
  const [tickerIndex, setTickerIndex] = useState(0);
  const tickerAnim = useRef(new RNAnimated.Value(0)).current;
  const vehicleX1 = useRef(new RNAnimated.Value(-20)).current;
  const vehicleX2 = useRef(new RNAnimated.Value(-20)).current;

  useEffect(() => {
    // Vehicle animations
    const animVehicle = (val: RNAnimated.Value, delay: number) => {
      RNAnimated.loop(
        RNAnimated.sequence([
          RNAnimated.delay(delay),
          RNAnimated.timing(val, {
            toValue: 300,
            duration: 3000,
            useNativeDriver: false,
          }),
          RNAnimated.timing(val, { toValue: -20, duration: 0, useNativeDriver: false }),
        ])
      ).start();
    };
    animVehicle(vehicleX1, 0);
    animVehicle(vehicleX2, 1500);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      RNAnimated.timing(tickerAnim, {
        toValue: -28,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setTickerIndex((i) => (i + 1) % TICKER_ITEMS.length);
        tickerAnim.setValue(28);
        RNAnimated.timing(tickerAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const current = TICKER_ITEMS[tickerIndex];
  const next = TICKER_ITEMS[(tickerIndex + 1) % TICKER_ITEMS.length];

  return (
    <GlassCard style={styles.widget}>
      {/* Title */}
      <View style={styles.titleRow}>
        <View style={[styles.titleIcon, { backgroundColor: colors.info + "22" }]}>
          <Feather name="cpu" size={16} color={colors.info} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>Smart City Integration</Text>
        <View style={[styles.livePill, { backgroundColor: colors.success + "22" }]}>
          <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
          <Text style={[styles.liveText, { color: colors.success }]}>LIVE</Text>
        </View>
      </View>

      {/* Traffic grid */}
      <Text style={[styles.gridLabel, { color: colors.mutedForeground }]}>TRAFFIC DENSITY MAP</Text>
      <View style={styles.grid}>
        {grid.map((color, i) => (
          <View key={i} style={[styles.cell, { backgroundColor: color + "CC" }]} />
        ))}
      </View>

      {/* Vehicle animation lane */}
      <View style={[styles.lane, { borderColor: colors.border }]}>
        <Text style={[styles.laneLabel, { color: colors.mutedForeground }]}>LIVE TRAFFIC</Text>
        <RNAnimated.View
          style={[styles.vehicle, styles.vehicle1, { transform: [{ translateX: vehicleX1 }] }]}
        >
          <Text style={styles.vehicleEmoji}>🚗</Text>
        </RNAnimated.View>
        <RNAnimated.View
          style={[styles.vehicle, styles.vehicle2, { transform: [{ translateX: vehicleX2 }] }]}
        >
          <Text style={styles.vehicleEmoji}>🚑</Text>
        </RNAnimated.View>
      </View>

      {/* Stats ticker */}
      <View style={[styles.tickerContainer, { borderColor: colors.border }]}>
        <RNAnimated.View style={[styles.tickerSlide, { transform: [{ translateY: tickerAnim }] }]}>
          <View style={styles.tickerItem}>
            <View style={[styles.tickerDot, { backgroundColor: current.dot }]} />
            <Text style={[styles.tickerText, { color: colors.mutedForeground }]} numberOfLines={1}>
              {current.text}
            </Text>
          </View>
          <View style={styles.tickerItem}>
            <View style={[styles.tickerDot, { backgroundColor: next.dot }]} />
            <Text style={[styles.tickerText, { color: colors.mutedForeground }]} numberOfLines={1}>
              {next.text}
            </Text>
          </View>
        </RNAnimated.View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  widget: { marginBottom: 0 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  titleIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  title: { flex: 1, fontSize: 14, fontWeight: "700" },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  liveDot: { width: 5, height: 5, borderRadius: 3 },
  liveText: { fontSize: 9, fontWeight: "800", letterSpacing: 0.5 },
  gridLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginBottom: 16,
  },
  cell: {
    width: (280 - 18) / 4,
    height: 24,
    borderRadius: 3,
  },
  lane: {
    height: 56,
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
    justifyContent: "center",
    position: "relative",
  },
  laneLabel: {
    position: "absolute",
    top: 6,
    left: 10,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  vehicle: {
    position: "absolute",
  },
  vehicle1: { top: 20 },
  vehicle2: { top: 30 },
  vehicleEmoji: { fontSize: 16 },
  tickerContainer: {
    height: 36,
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
    justifyContent: "center",
  },
  tickerSlide: {},
  tickerItem: {
    flexDirection: "row",
    alignItems: "center",
    height: 36,
    paddingHorizontal: 10,
    gap: 8,
  },
  tickerDot: { width: 6, height: 6, borderRadius: 3, flexShrink: 0 },
  tickerText: { fontSize: 12, flex: 1 },
});
