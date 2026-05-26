import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Alert, Linking, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import type { Service } from "@/data/mockServices";
import { serviceTypeConfig } from "@/data/mockServices";

interface ServiceCardProps {
  service: Service;
  compact?: boolean;
}

export function ServiceCard({ service, compact = false }: ServiceCardProps) {
  const colors = useColors();
  const config = serviceTypeConfig[service.type];

  const handleCall = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const url = `tel:${service.phone.replace(/\s/g, "")}`;
    Linking.openURL(url).catch(() => {
      Alert.alert("Call", `Calling ${service.name}: ${service.phone}`);
    });
  };

  const handleNavigate = () => {
    const url = `https://maps.google.com/?q=${service.lat},${service.lng}`;
    Linking.openURL(url).catch(() => {});
  };

  const renderStars = (rating: number) => {
    return "★".repeat(Math.floor(rating)) + "☆".repeat(5 - Math.floor(rating));
  };

  if (compact) {
    return (
      <View
        style={[
          styles.compactCard,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <View style={[styles.typeIndicator, { backgroundColor: config.color }]} />
        <View style={styles.compactInfo}>
          <Text style={[styles.compactName, { color: colors.foreground }]} numberOfLines={1}>
            {service.name}
          </Text>
          <Text style={[styles.compactMeta, { color: colors.mutedForeground }]}>
            {service.distance} • {renderStars(service.rating)}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleCall}
          style={[styles.callBtnSmall, { backgroundColor: config.color }]}
        >
          <Feather name="phone" size={14} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.typeBadge, { backgroundColor: config.color + "22" }]}>
          <Feather name={config.icon as any} size={14} color={config.color} />
          <Text style={[styles.typeLabel, { color: config.color }]}>{config.label.slice(0, -1)}</Text>
        </View>
        <View style={[styles.openBadge, { backgroundColor: service.isOpen ? "#4CAF5022" : "#9E9E9E22" }]}>
          <Text style={[styles.openText, { color: service.isOpen ? "#4CAF50" : "#9E9E9E" }]}>
            {service.isOpen ? "Open" : "Closed"}
          </Text>
        </View>
      </View>

      <Text style={[styles.name, { color: colors.foreground }]}>{service.name}</Text>
      <Text style={[styles.address, { color: colors.mutedForeground }]} numberOfLines={1}>
        {service.address}
      </Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Feather name="map-pin" size={12} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{service.distance}</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={[styles.stars, { color: "#F9A825" }]}>{renderStars(service.rating)}</Text>
          <Text style={[styles.ratingNum, { color: colors.mutedForeground }]}>
            {service.rating.toFixed(1)}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          onPress={handleCall}
          style={[styles.callBtn, { backgroundColor: config.color }]}
        >
          <Feather name="phone" size={14} color="#fff" />
          <Text style={styles.callBtnText}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleNavigate}
          style={[styles.navBtn, { borderColor: colors.border }]}
        >
          <Feather name="navigation" size={14} color={colors.foreground} />
          <Text style={[styles.navBtnText, { color: colors.foreground }]}>Navigate</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  openBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  openText: {
    fontSize: 11,
    fontWeight: "600",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  address: {
    fontSize: 12,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
  },
  stars: {
    fontSize: 11,
  },
  ratingNum: {
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  callBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
  },
  callBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  navBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
  },
  navBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  compactCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 8,
  },
  typeIndicator: {
    width: 4,
    alignSelf: "stretch",
  },
  compactInfo: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  compactName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  compactMeta: {
    fontSize: 11,
  },
  callBtnSmall: {
    padding: 12,
    alignSelf: "stretch",
    justifyContent: "center",
  },
});
