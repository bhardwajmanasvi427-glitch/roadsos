import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassCard } from "@/components/GlassCard";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [showQR, setShowQR] = useState(false);

  const qrData = user
    ? JSON.stringify({
        name: user.name,
        blood: user.bloodGroup,
        conditions: user.medicalConditions,
        contacts: user.emergencyContacts.map((c) => `${c.name}: ${c.phone}`),
        phone: user.phone,
      })
    : "{}";

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const topPad = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + topPad + 20, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 80) },
        ]}
      >
        {/* Header */}
        <View style={styles.profileHeader}>
          <View style={[styles.bigAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.bigAvatarText}>
              {user?.name ? user.name[0].toUpperCase() : "?"}
            </Text>
          </View>
          <Text style={[styles.profileName, { color: colors.foreground }]}>
            {user?.name || "Unknown"}
          </Text>
          <Text style={[styles.profilePhone, { color: colors.mutedForeground }]}>
            {user?.phone || ""}
          </Text>
          <View style={[styles.bloodBadge, { backgroundColor: colors.primary + "22", borderColor: colors.primary }]}>
            <Feather name="droplet" size={12} color={colors.primary} />
            <Text style={[styles.bloodText, { color: colors.primary }]}>
              {user?.bloodGroup || "Unknown"} Blood Group
            </Text>
          </View>
        </View>

        {/* Medical Info */}
        <Section title="Medical Info" colors={colors}>
          <GlassCard>
            <InfoRow
              icon="droplet"
              label="Blood Group"
              value={user?.bloodGroup || "Not set"}
              color={colors.primary}
              colors={colors}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <InfoRow
              icon="file-text"
              label="Medical Conditions"
              value={user?.medicalConditions || "None reported"}
              color={colors.info}
              colors={colors}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <InfoRow
              icon="phone"
              label="Phone"
              value={user?.phone || "Not set"}
              color={colors.success}
              colors={colors}
            />
          </GlassCard>
        </Section>

        {/* Emergency Contacts */}
        <Section title="Emergency Contacts" colors={colors}>
          {user?.emergencyContacts && user.emergencyContacts.length > 0 ? (
            user.emergencyContacts.map((contact, i) => (
              <GlassCard key={i} style={{ marginBottom: 10 }} padding={14}>
                <View style={styles.contactRow}>
                  <View style={[styles.contactAvatar, { backgroundColor: colors.primary + "22" }]}>
                    <Text style={[styles.contactAvatarText, { color: colors.primary }]}>
                      {contact.name[0]?.toUpperCase() || "?"}
                    </Text>
                  </View>
                  <View style={styles.contactInfo}>
                    <Text style={[styles.contactName, { color: colors.foreground }]}>{contact.name}</Text>
                    <Text style={[styles.contactRelation, { color: colors.mutedForeground }]}>
                      {contact.relationship || "Contact"} • {contact.phone}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.callIconBtn, { backgroundColor: colors.success + "22" }]}
                    onPress={() => {}}
                  >
                    <Feather name="phone" size={16} color={colors.success} />
                  </TouchableOpacity>
                </View>
              </GlassCard>
            ))
          ) : (
            <GlassCard padding={20}>
              <View style={styles.emptyContacts}>
                <Feather name="users" size={24} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No emergency contacts added
                </Text>
              </View>
            </GlassCard>
          )}
        </Section>

        {/* QR Code */}
        <Section title="Emergency QR Code" colors={colors}>
          <GlassCard padding={20}>
            <Text style={[styles.qrDescription, { color: colors.mutedForeground }]}>
              Emergency responders can scan this QR code to access your medical profile instantly.
            </Text>
            <TouchableOpacity
              onPress={() => setShowQR(!showQR)}
              style={[styles.qrToggleBtn, { borderColor: colors.border }]}
            >
              <Feather name={showQR ? "eye-off" : "eye"} size={16} color={colors.foreground} />
              <Text style={[styles.qrToggleText, { color: colors.foreground }]}>
                {showQR ? "Hide QR Code" : "Show QR Code"}
              </Text>
            </TouchableOpacity>
            {showQR && (
              <View style={styles.qrContainer}>
                <View style={[styles.qrWrapper, { backgroundColor: "#fff", padding: 16, borderRadius: 12 }]}>
                  <QRCode
                    value={qrData}
                    size={160}
                    color="#0A0A0F"
                    backgroundColor="#ffffff"
                  />
                </View>
                <Text style={[styles.qrHint, { color: colors.mutedForeground }]}>
                  Scan with any QR reader
                </Text>
              </View>
            )}
          </GlassCard>
        </Section>

        {/* Settings */}
        <Section title="Settings" colors={colors}>
          <GlassCard padding={0}>
            <SettingRow
              icon="bell"
              label="Notifications"
              hasToggle
              toggled={true}
              onToggle={() => {}}
              colors={colors}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingRow
              icon="shield"
              label="Shake to SOS"
              hasToggle
              toggled={true}
              onToggle={() => {}}
              colors={colors}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingRow
              icon="edit-2"
              label="Edit Profile"
              onPress={() => router.push("/(auth)/profile-setup")}
              colors={colors}
            />
          </GlassCard>
        </Section>

        {/* Emergency Numbers */}
        <Section title="Emergency Hotlines" colors={colors}>
          <GlassCard padding={0}>
            {[
              { label: "National Emergency", number: "112", color: colors.primary },
              { label: "Ambulance", number: "102", color: colors.info },
              { label: "Police", number: "100", color: colors.policeColor },
              { label: "Fire Brigade", number: "101", color: colors.warning },
              { label: "NHAI Highway", number: "1033", color: colors.towingColor },
            ].map((item, i, arr) => (
              <View key={item.number}>
                <TouchableOpacity style={styles.hotlineRow}>
                  <Text style={[styles.hotlineLabel, { color: colors.foreground }]}>{item.label}</Text>
                  <View style={[styles.hotlineNumber, { backgroundColor: item.color + "22" }]}>
                    <Text style={[styles.hotlineNumberText, { color: item.color }]}>{item.number}</Text>
                  </View>
                </TouchableOpacity>
                {i < arr.length - 1 && (
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                )}
              </View>
            ))}
          </GlassCard>
        </Section>

        {/* Logout */}
        <TouchableOpacity
          onPress={handleLogout}
          style={[styles.logoutBtn, { borderColor: colors.destructive + "55" }]}
        >
          <Feather name="log-out" size={18} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function Section({
  title,
  children,
  colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.primary }]}>{title.toUpperCase()}</Text>
      {children}
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
  color,
  colors,
}: {
  icon: string;
  label: string;
  value: string;
  color: string;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={[styles.infoIconCircle, { backgroundColor: color + "22" }]}>
        <Feather name={icon as any} size={14} color={color} />
      </View>
      <View style={styles.infoContent}>
        <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
      </View>
    </View>
  );
}

function SettingRow({
  icon,
  label,
  hasToggle,
  toggled,
  onToggle,
  onPress,
  colors,
}: {
  icon: string;
  label: string;
  hasToggle?: boolean;
  toggled?: boolean;
  onToggle?: () => void;
  onPress?: () => void;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress || onToggle}
    >
      <View style={[styles.settingIcon, { backgroundColor: colors.muted }]}>
        <Feather name={icon as any} size={16} color={colors.foreground} />
      </View>
      <Text style={[styles.settingLabel, { color: colors.foreground }]}>{label}</Text>
      {hasToggle ? (
        <View
          style={[
            styles.toggle,
            { backgroundColor: toggled ? colors.primary : colors.border },
          ]}
        >
          <View
            style={[
              styles.toggleThumb,
              { transform: [{ translateX: toggled ? 18 : 2 }] },
            ]}
          />
        </View>
      ) : (
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  profileHeader: { alignItems: "center", marginBottom: 28 },
  bigAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  bigAvatarText: { color: "#fff", fontSize: 32, fontWeight: "900" },
  profileName: { fontSize: 22, fontWeight: "800", marginBottom: 4 },
  profilePhone: { fontSize: 14, marginBottom: 12 },
  bloodBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  bloodText: { fontSize: 12, fontWeight: "700" },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  divider: { height: 1, marginHorizontal: 14 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  infoIconCircle: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, marginBottom: 2 },
  infoValue: { fontSize: 15, fontWeight: "600" },
  contactRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  contactAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  contactAvatarText: { fontSize: 16, fontWeight: "700" },
  contactInfo: { flex: 1 },
  contactName: { fontSize: 15, fontWeight: "600", marginBottom: 2 },
  contactRelation: { fontSize: 12 },
  callIconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  emptyContacts: { alignItems: "center", gap: 10, paddingVertical: 8 },
  emptyText: { fontSize: 14 },
  qrDescription: { fontSize: 13, lineHeight: 19, marginBottom: 14 },
  qrToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  qrToggleText: { fontSize: 14, fontWeight: "600" },
  qrContainer: { alignItems: "center", marginTop: 20, gap: 12 },
  qrWrapper: { elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6 },
  qrHint: { fontSize: 12 },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  settingIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  settingLabel: { flex: 1, fontSize: 15, fontWeight: "500" },
  toggle: { width: 42, height: 24, borderRadius: 12, justifyContent: "center" },
  toggleThumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff", position: "absolute" },
  hotlineRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  hotlineLabel: { flex: 1, fontSize: 14, fontWeight: "500" },
  hotlineNumber: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  hotlineNumberText: { fontSize: 14, fontWeight: "800" },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  logoutText: { fontSize: 16, fontWeight: "700" },
});
