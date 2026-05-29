import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { CrashDetector, SimulateCrashButton } from "@/components/CrashDetector";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { VoiceIndicator } from "@/components/VoiceIndicator";
import { AuthProvider } from "@/contexts/AuthContext";
import { CrashDetectionProvider } from "@/contexts/CrashDetectionContext";
import { SOSProvider } from "@/contexts/SOSContext";

if (Platform.OS !== "web") {
  SplashScreen.preventAutoHideAsync();
}

const queryClient = new QueryClient();

function KeyboardWrapper({ children }: { children: React.ReactNode }) {
  if (Platform.OS === "web") return <>{children}</>;
  const { KeyboardProvider } = require("react-native-keyboard-controller");
  return <KeyboardProvider>{children}</KeyboardProvider>;
}

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="sos"
        options={{ presentation: "fullScreenModal", headerShown: false }}
      />
      <Stack.Screen
        name="golden-hour"
        options={{ headerShown: false, animation: "slide_from_bottom" }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (Platform.OS !== "web" && (fontsLoaded || fontError)) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardWrapper>
              <AuthProvider>
                <SOSProvider>
                  <CrashDetectionProvider>
                    <RootLayoutNav />
                    <CrashDetector />
                    <SimulateCrashButton />
                    <VoiceIndicator bottomOffset={100} />
                  </CrashDetectionProvider>
                </SOSProvider>
              </AuthProvider>
            </KeyboardWrapper>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
