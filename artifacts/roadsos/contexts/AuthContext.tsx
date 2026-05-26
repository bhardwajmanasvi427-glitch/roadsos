import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface UserProfile {
  uid: string;
  phone: string;
  name: string;
  bloodGroup: string;
  medicalConditions: string;
  emergencyContacts: EmergencyContact[];
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string) => Promise<{ isReturning: boolean }>;
  saveProfile: (profile: Omit<UserProfile, "uid" | "phone">) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const SESSION_KEY = "@roadsos_session";
const USERS_KEY = "@roadsos_users";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const sessionPhone = await AsyncStorage.getItem(SESSION_KEY);
      if (sessionPhone) {
        const usersRaw = await AsyncStorage.getItem(USERS_KEY);
        const users: Record<string, UserProfile> = usersRaw ? JSON.parse(usersRaw) : {};
        if (users[sessionPhone]) {
          setUser(users[sessionPhone]);
        }
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  }

  async function login(phone: string): Promise<{ isReturning: boolean }> {
    const usersRaw = await AsyncStorage.getItem(USERS_KEY);
    const users: Record<string, UserProfile> = usersRaw ? JSON.parse(usersRaw) : {};

    let profile = users[phone];
    const isReturning = !!(profile && profile.name);

    if (!profile) {
      profile = {
        uid: Date.now().toString() + Math.random().toString(36).substring(2, 9),
        phone,
        name: "",
        bloodGroup: "",
        medicalConditions: "",
        emergencyContacts: [],
      };
      users[phone] = profile;
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    await AsyncStorage.setItem(SESSION_KEY, phone);
    setUser(profile);
    return { isReturning };
  }

  async function saveProfile(profile: Omit<UserProfile, "uid" | "phone">) {
    if (!user) return;
    const updated: UserProfile = { ...user, ...profile };

    const usersRaw = await AsyncStorage.getItem(USERS_KEY);
    const users: Record<string, UserProfile> = usersRaw ? JSON.parse(usersRaw) : {};
    users[user.phone] = updated;

    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    setUser(updated);
  }

  async function updateProfile(updates: Partial<UserProfile>) {
    if (!user) return;
    const updated: UserProfile = { ...user, ...updates };

    const usersRaw = await AsyncStorage.getItem(USERS_KEY);
    const users: Record<string, UserProfile> = usersRaw ? JSON.parse(usersRaw) : {};
    users[user.phone] = updated;

    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    setUser(updated);
  }

  async function logout() {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user && !!user.name,
        login,
        saveProfile,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
