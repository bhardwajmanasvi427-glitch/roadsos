import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmergencyContact, useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function ProfileSetupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { saveProfile } = useAuth();

  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [medicalConditions, setMedicalConditions] = useState("");
  const [contacts, setContacts] = useState<EmergencyContact[]>([
    { name: "", phone: "", relationship: "" },
  ]);
  const [saving, setSaving] = useState(false);

  const addContact = () => {
    if (contacts.length < 3) {
      setContacts([...contacts, { name: "", phone: "", relationship: "" }]);
    }
  };

  const removeContact = (index: number) => {
    setContacts(contacts.filter((_, i) => i !== index));
  };

  const updateContact = (
    index: number,
    field: keyof EmergencyContact,
    value: string
  ) => {
    const updated = [...contacts];
    updated[index] = { ...updated[index], [field]: value };
    setContacts(updated);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter your name");
      return;
    }
    if (!bloodGroup) {
      Alert.alert("Required", "Please select your blood group");
      return;
    }
    setSaving(true);
    try {
      const validContacts = contacts.filter((c) => c.name.trim() && c.phone.trim());
      await saveProfile({
        name: name.trim(),
        bloodGroup,
        medicalConditions: medicalConditions.trim(),
        emergencyContacts: validContacts,
      });
      router.replace("/(tabs)");
    } catch {
      Alert.alert("Error", "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    backgroundColor: colors.input,
    borderColor: colors.border,
    color: colors.foreground,
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 20), borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Setup Profile</Text>
        <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
          Your emergency medical profile
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Section title="Personal Info" colors={colors}>
          <Field label="Full Name" colors={colors}>
            <TextInput
              style={[styles.input, inputStyle]}
              placeholder="Enter your full name"
              placeholderTextColor={colors.mutedForeground}
              value={name}
              onChangeText={setName}
            />
          </Field>

          <Field label="Blood Group" colors={colors}>
            <View style={styles.bloodGroupGrid}>
              {BLOOD_GROUPS.map((bg) => (
                <TouchableOpacity
                  key={bg}
                  onPress={() => setBloodGroup(bg)}
                  style={[
                    styles.bloodGroupBtn,
                    {
                      borderColor: bloodGroup === bg ? colors.primary : colors.border,
                      backgroundColor:
                        bloodGroup === bg ? colors.primary + "22" : colors.input,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.bloodGroupText,
                      { color: bloodGroup === bg ? colors.primary : colors.mutedForeground },
                    ]}
                  >
                    {bg}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Field>

          <Field label="Medical Conditions (optional)" colors={colors}>
            <TextInput
              style={[styles.input, styles.textarea, inputStyle]}
              placeholder="Diabetes, hypertension, allergies..."
              placeholderTextColor={colors.mutedForeground}
              value={medicalConditions}
              onChangeText={setMedicalConditions}
              multiline
              numberOfLines={3}
            />
          </Field>
        </Section>

        <Section title="Emergency Contacts" colors={colors}>
          {contacts.map((contact, index) => (
            <View
              key={index}
              style={[styles.contactCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.contactHeader}>
                <Text style={[styles.contactNum, { color: colors.primary }]}>
                  Contact {index + 1}
                </Text>
                {contacts.length > 1 && (
                  <TouchableOpacity onPress={() => removeContact(index)}>
                    <Feather name="trash-2" size={16} color={colors.destructive} />
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                style={[styles.input, inputStyle, { marginBottom: 8 }]}
                placeholder="Contact name"
                placeholderTextColor={colors.mutedForeground}
                value={contact.name}
                onChangeText={(v) => updateContact(index, "name", v)}
              />
              <TextInput
                style={[styles.input, inputStyle, { marginBottom: 8 }]}
                placeholder="Phone number"
                placeholderTextColor={colors.mutedForeground}
                value={contact.phone}
                onChangeText={(v) => updateContact(index, "phone", v)}
                keyboardType="phone-pad"
              />
              <TextInput
                style={[styles.input, inputStyle]}
                placeholder="Relationship (e.g. Mother)"
                placeholderTextColor={colors.mutedForeground}
                value={contact.relationship}
                onChangeText={(v) => updateContact(index, "relationship", v)}
              />
            </View>
          ))}

          {contacts.length < 3 && (
            <TouchableOpacity
              onPress={addContact}
              style={[styles.addContactBtn, { borderColor: colors.border }]}
            >
              <Feather name="plus" size={16} color={colors.mutedForeground} />
              <Text style={[styles.addContactText, { color: colors.mutedForeground }]}>
                Add another contact
              </Text>
            </TouchableOpacity>
          )}
        </Section>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            borderTopColor: colors.border,
            backgroundColor: colors.background,
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 8),
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary, opacity: saving ? 0.7 : 1 }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? "Saving..." : "Save & Continue"}</Text>
          {!saving && <Feather name="check" size={18} color="#fff" />}
        </TouchableOpacity>
      </View>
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
      <Text style={[styles.sectionTitle, { color: colors.primary }]}>{title}</Text>
      {children}
    </View>
  );
}

function Field({
  label,
  children,
  colors,
}: {
  label: string;
  children: React.ReactNode;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  headerSub: { fontSize: 13, marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20 },
  section: { marginBottom: 28 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 12, fontWeight: "600", marginBottom: 6, letterSpacing: 0.3 },
  input: {
    height: 46,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  textarea: {
    height: 90,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  bloodGroupGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  bloodGroupBtn: {
    width: 60,
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  bloodGroupText: { fontSize: 13, fontWeight: "700" },
  contactCard: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
  },
  contactHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  contactNum: { fontSize: 12, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  addContactBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 12,
    paddingVertical: 14,
  },
  addContactText: { fontSize: 14, fontWeight: "600" },
  footer: {
    padding: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  saveBtn: {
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
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
