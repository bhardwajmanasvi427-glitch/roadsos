import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Dimensions,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MapViewWrapper } from "@/components/MapViewWrapper";
import { ServiceCard } from "@/components/ServiceCard";
import { mockServices, serviceTypeConfig, ServiceType } from "@/data/mockServices";
import { useColors } from "@/hooks/useColors";

const { height } = Dimensions.get("window");
const FILTER_TYPES: (ServiceType | "all")[] = ["all", "hospital", "police", "towing", "puncture"];

export default function MapScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<ServiceType | "all">("all");
  const [sheetExpanded, setSheetExpanded] = useState(false);

  const filteredServices =
    activeFilter === "all"
      ? mockServices
      : mockServices.filter((s) => s.type === activeFilter);

  const topPad = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Map */}
      <View style={styles.mapContainer}>
        <MapViewWrapper services={filteredServices} />

        {/* Filter chips overlay */}
        <View
          style={[
            styles.filterBar,
            { top: insets.top + topPad + 12 },
          ]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {FILTER_TYPES.map((type) => {
              const isAll = type === "all";
              const isActive = activeFilter === type;
              const color = isAll ? colors.primary : serviceTypeConfig[type as ServiceType]?.color;
              return (
                <TouchableOpacity
                  key={type}
                  onPress={() => setActiveFilter(type)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: isActive ? color : colors.card,
                      borderColor: isActive ? color : colors.border,
                    },
                  ]}
                >
                  {!isAll && (
                    <Feather
                      name={serviceTypeConfig[type as ServiceType]?.icon as any}
                      size={12}
                      color={isActive ? "#fff" : color}
                    />
                  )}
                  <Text
                    style={[
                      styles.filterText,
                      { color: isActive ? "#fff" : colors.foreground },
                    ]}
                  >
                    {isAll ? "All" : serviceTypeConfig[type as ServiceType]?.label}
                  </Text>
                  {!isAll && (
                    <View
                      style={[
                        styles.filterCount,
                        { backgroundColor: isActive ? "rgba(255,255,255,0.3)" : color + "33" },
                      ]}
                    >
                      <Text style={[styles.filterCountText, { color: isActive ? "#fff" : color }]}>
                        {mockServices.filter((s) => s.type === type).length}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Bottom Sheet */}
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0),
            height: sheetExpanded ? height * 0.6 : 280,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.sheetHandle}
          onPress={() => setSheetExpanded(!sheetExpanded)}
        >
          <View style={[styles.handleBar, { backgroundColor: colors.border }]} />
          <View style={styles.sheetTitleRow}>
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
              {filteredServices.length} Services Nearby
            </Text>
            <Feather
              name={sheetExpanded ? "chevron-down" : "chevron-up"}
              size={20}
              color={colors.mutedForeground}
            />
          </View>
        </TouchableOpacity>

        <FlatList
          data={filteredServices}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ServiceCard service={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={sheetExpanded}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapContainer: { flex: 1, position: "relative" },
  map: { flex: 1 },
  webMapFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  webMapText: { fontSize: 16, fontWeight: "600" },
  webMapSub: { fontSize: 13 },
  filterBar: {
    position: "absolute",
    left: 0,
    right: 0,
  },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  filterText: { fontSize: 12, fontWeight: "600" },
  filterCount: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 10,
    minWidth: 18,
    alignItems: "center",
  },
  filterCountText: { fontSize: 10, fontWeight: "700" },
  sheet: {
    borderTopWidth: 1,
  },
  sheetHandle: { paddingBottom: 8 },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 12,
  },
  sheetTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sheetTitle: { fontSize: 16, fontWeight: "700" },
  listContent: { paddingHorizontal: 16, paddingBottom: 16 },
});
