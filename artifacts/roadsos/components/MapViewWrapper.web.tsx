import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import type { Service } from "@/data/mockServices";
import { useColors } from "@/hooks/useColors";

interface MapViewWrapperProps {
  services: Service[];
}

export function MapViewWrapper({ services }: MapViewWrapperProps) {
  const colors = useColors();
  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <Feather name="map" size={48} color={colors.border} />
      <Text style={[styles.title, { color: colors.mutedForeground }]}>
        Map view available on mobile
      </Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        {services.length} services listed below — scan QR in the URL bar to open on your phone
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    padding: 32,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  sub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    maxWidth: 280,
  },
});
