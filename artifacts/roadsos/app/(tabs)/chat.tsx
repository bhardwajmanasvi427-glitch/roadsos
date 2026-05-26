import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  "I had an accident",
  "Nearest hospital",
  "First aid for bleeding",
  "Car broke down",
  "I need towing",
  "Emergency contacts",
];

const AI_RESPONSES: Record<string, string> = {
  accident: `EMERGENCY PROTOCOL — Accident:\n\n1. Check yourself and passengers for injuries\n2. Move to safety away from traffic\n3. Call 112 immediately\n4. Do NOT move injured persons unless in immediate danger\n5. Apply pressure to wounds with clean cloth\n6. Keep injured persons warm and still\n7. Do NOT give food or water\n\nNearest hospital: AIIMS Delhi\n📞 +91-11-26588500`,
  hospital: `Nearest hospitals to your location:\n\n🏥 Ram Manohar Lohia Hospital — 1.8 km\n📞 +91-11-23365525\n\n🏥 AIIMS Delhi — 2.4 km\n📞 +91-11-26588500\n\n🏥 Safdarjung Hospital — 3.1 km\n📞 +91-11-26707444\n\nOpen the Map tab for navigation.`,
  bleeding: `FIRST AID — Bleeding:\n\n1. Apply firm, direct pressure with clean cloth\n2. Do NOT remove cloth — add more on top if soaking through\n3. Elevate the injured area above heart level if possible\n4. For severe limb bleeding: apply tourniquet 2 inches above wound\n5. Call 112 for severe or arterial bleeding\n6. Keep patient calm and still\n7. Monitor for shock (pale skin, rapid breathing)\n\nSeek emergency care immediately.`,
  towing: `Towing services near you:\n\n🚛 Sharma Tyre Works — 0.8 km\n📞 +91-98765-11111\n\n🚛 Delhi Roadside Towing — 3.8 km\n📞 +91-98111-12345\n\n🚛 Quick Tow Services — 5.2 km\n📞 +91-98765-43210\n\nFor breakdown emergencies, also call:\n📞 NHAI Helpline: 1033`,
  broke: `Vehicle Breakdown Protocol:\n\n1. Pull to the side of the road safely\n2. Turn on hazard lights\n3. Place warning triangle 50m behind vehicle\n4. Stay inside if on highway (dangerous outside)\n5. Call towing service\n\nNearest towing: Sharma Tyre Works\n📞 +91-98765-11111\n\nNHAI Helpline: 1033`,
  contact: `Your emergency contacts:\n\nTo add or update emergency contacts,\ngo to Profile → Emergency Contacts\n\nIn case of emergency:\n• National Emergency: 112\n• Ambulance: 102\n• Police: 100\n• Fire: 101\n• Traffic Police: 1095`,
};

function getMockResponse(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("accident") || lower.includes("crash") || lower.includes("collision"))
    return AI_RESPONSES.accident;
  if (lower.includes("hospital") || lower.includes("medical") || lower.includes("ambulance"))
    return AI_RESPONSES.hospital;
  if (lower.includes("bleed") || lower.includes("wound") || lower.includes("first aid"))
    return AI_RESPONSES.bleeding;
  if (lower.includes("tow") || lower.includes("stuck") || lower.includes("flat"))
    return AI_RESPONSES.towing;
  if (lower.includes("broke") || lower.includes("breakdown") || lower.includes("engine"))
    return AI_RESPONSES.broke;
  if (lower.includes("contact") || lower.includes("help") || lower.includes("emergency number"))
    return AI_RESPONSES.contact;
  return `I'm ROADSOS AI, your emergency assistant. I can help with:\n\n• Accident guidance\n• First aid instructions\n• Finding nearby hospitals & services\n• Towing & breakdown assistance\n• Emergency contact information\n\nPlease describe your emergency and I'll provide immediate guidance.`;
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      text: "Hello! I'm ROADSOS AI, your emergency assistant. I'm here 24/7 to help with roadside emergencies, first aid guidance, and connecting you with nearby services.\n\nHow can I help you?",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      const userMsg: Message = {
        id: Date.now().toString(),
        text: text.trim(),
        isUser: true,
        timestamp: new Date(),
      };
      const currentMessages = [...messages, userMsg];
      setMessages(currentMessages);
      setInput("");
      setIsTyping(true);
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      await new Promise((r) => setTimeout(r, 900 + Math.random() * 600));

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: getMockResponse(text),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages([...currentMessages, aiMsg]);
      setIsTyping(false);
    },
    [messages]
  );

  const topPad = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {/* Quick prompts */}
        <View
          style={[
            styles.promptsBar,
            {
              borderBottomColor: colors.border,
              paddingTop: insets.top + topPad + 8,
              backgroundColor: colors.background,
            },
          ]}
        >
          <ScrollablePrompts prompts={QUICK_PROMPTS} onPress={sendMessage} colors={colors} />
        </View>

        {/* Messages */}
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ChatBubble message={item} colors={colors} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          inverted={false}
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: true })
          }
          ListFooterComponent={
            isTyping ? <TypingIndicator colors={colors} /> : null
          }
        />

        {/* Input */}
        <View
          style={[
            styles.inputBar,
            {
              borderTopColor: colors.border,
              backgroundColor: colors.background,
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 8),
            },
          ]}
        >
          <View
            style={[
              styles.inputContainer,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <TextInput
              style={[styles.textInput, { color: colors.foreground }]}
              placeholder="Describe your emergency..."
              placeholderTextColor={colors.mutedForeground}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={500}
              returnKeyType="send"
              onSubmitEditing={() => sendMessage(input)}
            />
            <TouchableOpacity
              onPress={() => sendMessage(input)}
              style={[
                styles.sendBtn,
                { backgroundColor: input.trim() ? colors.primary : colors.muted },
              ]}
              disabled={!input.trim()}
            >
              <Feather name="send" size={16} color={input.trim() ? "#fff" : colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function ScrollablePrompts({
  prompts,
  onPress,
  colors,
}: {
  prompts: string[];
  onPress: (t: string) => void;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <FlatList
      horizontal
      data={prompts}
      keyExtractor={(item) => item}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.promptsScroll}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => onPress(item)}
          style={[
            styles.promptChip,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.promptText, { color: colors.foreground }]}>{item}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

function ChatBubble({
  message,
  colors,
}: {
  message: Message;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  const time = message.timestamp.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View style={[styles.bubbleRow, message.isUser && styles.bubbleRowUser]}>
      {!message.isUser && (
        <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
          <Feather name="zap" size={14} color="#fff" />
        </View>
      )}
      <View style={styles.bubbleContent}>
        <View
          style={[
            styles.bubble,
            message.isUser
              ? { backgroundColor: colors.primary, borderBottomRightRadius: 4 }
              : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderBottomLeftRadius: 4 },
          ]}
        >
          <Text
            style={[
              styles.bubbleText,
              { color: message.isUser ? "#fff" : colors.foreground },
            ]}
          >
            {message.text}
          </Text>
        </View>
        <Text style={[styles.bubbleTime, { color: colors.mutedForeground }]}>{time}</Text>
      </View>
    </View>
  );
}

function TypingIndicator({
  colors,
}: {
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <View style={styles.bubbleRow}>
      <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
        <Feather name="zap" size={14} color="#fff" />
      </View>
      <View
        style={[
          styles.bubble,
          styles.typingBubble,
          { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
        ]}
      >
        <Text style={[styles.typingText, { color: colors.mutedForeground }]}>
          ROADSOS AI is thinking...
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  promptsBar: { borderBottomWidth: 1, paddingBottom: 10 },
  promptsScroll: { paddingHorizontal: 16, gap: 8 },
  promptChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  promptText: { fontSize: 12, fontWeight: "500" },
  listContent: { padding: 16, gap: 12 },
  bubbleRow: { flexDirection: "row", gap: 8, maxWidth: "88%" },
  bubbleRowUser: { alignSelf: "flex-end", flexDirection: "row-reverse" },
  aiAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-end",
  },
  bubbleContent: { flex: 1, gap: 3 },
  bubble: {
    borderRadius: 16,
    padding: 12,
  },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  bubbleTime: { fontSize: 10, paddingHorizontal: 4 },
  typingBubble: { borderBottomLeftRadius: 4 },
  typingText: { fontSize: 13, fontStyle: "italic" },
  inputBar: {
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderWidth: 1,
    borderRadius: 24,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  textInput: {
    flex: 1,
    maxHeight: 100,
    fontSize: 14,
    lineHeight: 20,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
