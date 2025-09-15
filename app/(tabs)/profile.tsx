import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

const EMERALD = "#10B981";
const STORAGE_KEY = "@campus_profile_v1";

type Role = "Student" | "Professor";

type Profile = {
  fullName: string;
  email: string;
  role: Role;
  department: string;
  year: string; // e.g., "Sophomore", "2nd Year MS"
  bio: string;
  notifyEvents: boolean;
  notifyAnnouncements: boolean;
  newsletter: boolean;
};

const DEFAULT_PROFILE: Profile = {
  fullName: "",
  email: "",
  role: "Student",
  department: "",
  year: "",
  bio: "",
  notifyEvents: true,
  notifyAnnouncements: true,
  newsletter: false,
};

export default function ProfileScreen() {
  const scheme = useColorScheme();
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [saving, setSaving] = useState(false);

  const colors =
    scheme === "dark"
      ? {
          bg: "#0B0F14",
          card: "#111827",
          border: "#1F2937",
          text: "#F3F4F6",
          sub: "#9CA3AF",
          accent: EMERALD,
          chipBg: "rgba(16,185,129,0.12)",
          chipText: "#86efac",
          avatarBg: "#064e3b",
        }
      : {
          bg: "#F3F4F6",
          card: "#FFFFFF",
          border: "#E5E7EB",
          text: "#111827",
          sub: "#6B7280",
          accent: EMERALD,
          chipBg: "rgba(16,185,129,0.10)",
          chipText: "#065f46",
          avatarBg: "#A7F3D0",
        };

  const styles = useMemo(() => makeStyles(colors), [scheme]);

  // Load saved profile
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(raw) });
      } catch (e) {
        console.warn("Failed to load profile", e);
      }
    })();
  }, []);

  const setField = <K extends keyof Profile>(key: K, val: Profile[K]) =>
    setProfile((p) => ({ ...p, [key]: val }));

  const initials = useMemo(() => {
    const s = (profile.fullName || "").trim();
    if (!s) return "U";
    const bits = s.split(/\s+/).filter(Boolean);
    return (bits[0]?.[0] || "U").toUpperCase() + (bits[1]?.[0]?.toUpperCase() || "");
  }, [profile.fullName]);

  const save = async () => {
    setSaving(true);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      Alert.alert("Saved", "Your profile has been updated.");
    } catch (e) {
      Alert.alert("Error", "Could not save profile.");
      console.warn("Failed to save profile", e);
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    Alert.alert("Reset profile?", "This will clear your saved profile.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: async () => {
          setProfile(DEFAULT_PROFILE);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PROFILE));
        },
      },
    ]);
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.kicker}>Campus</Text>
        <Text style={styles.title}>Profile</Text>
      </View>

      {/* Top card: avatar + name/email + role */}
      <View style={styles.card}>
        {/* Avatar with initials (no image) */}
        <View style={[styles.avatar, { backgroundColor: colors.avatarBg }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        {/* Name + Email */}
        <TextInput
          placeholder="Full name"
          placeholderTextColor={colors.sub}
          value={profile.fullName}
          onChangeText={(t) => setField("fullName", t)}
          style={[styles.input, { marginTop: 8 }]}
        />
        <TextInput
          placeholder="Email"
          placeholderTextColor={colors.sub}
          autoCapitalize="none"
          keyboardType="email-address"
          value={profile.email}
          onChangeText={(t) => setField("email", t)}
          style={styles.input}
        />

        {/* Role segmented control */}
        <Text style={styles.label}>Role</Text>
        <View style={styles.segment}>
          {(["Student", "Professor"] as Role[]).map((r) => {
            const active = profile.role === r;
            return (
              <Pressable
                key={r}
                onPress={() => setField("role", r)}
                style={[styles.segmentBtn, active && { backgroundColor: colors.accent }]}
              >
                <Text style={[styles.segmentText, active && { color: "white", fontWeight: "700" }]}>
                  {r}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Academic info */}
      <View style={styles.card}>
        <Text style={styles.label}>Department</Text>
        <TextInput
          placeholder="e.g., Computer Science"
          placeholderTextColor={colors.sub}
          value={profile.department}
          onChangeText={(t) => setField("department", t)}
          style={styles.input}
        />

        <Text style={styles.label}>Year</Text>
        <TextInput
          placeholder="e.g., Sophomore / 2nd Year MS"
          placeholderTextColor={colors.sub}
          value={profile.year}
          onChangeText={(t) => setField("year", t)}
          style={styles.input}
        />

        <Text style={styles.label}>Bio</Text>
        <TextInput
          placeholder="Tell us about yourself…"
          placeholderTextColor={colors.sub}
          value={profile.bio}
          onChangeText={(t) => setField("bio", t)}
          style={[styles.input, styles.textarea]}
          multiline
        />
      </View>

      {/* Notifications */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Notifications</Text>

        <RowToggle
          label="Event reminders"
          value={profile.notifyEvents}
          onChange={(v) => setField("notifyEvents", v)}
          scheme={scheme}
        />
        <RowToggle
          label="Announcements"
          value={profile.notifyAnnouncements}
          onChange={(v) => setField("notifyAnnouncements", v)}
          scheme={scheme}
        />
        <RowToggle
          label="Newsletter"
          value={profile.newsletter}
          onChange={(v) => setField("newsletter", v)}
          scheme={scheme}
        />
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <Pressable onPress={save} style={[styles.primaryBtn, saving && { opacity: 0.7 }]}>
          <Text style={styles.primaryBtnText}>{saving ? "Saving…" : "Save changes"}</Text>
        </Pressable>
        <Pressable onPress={reset} style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>Reset</Text>
        </Pressable>
      </View>

      <Text style={styles.footerHint}>
        Tip: Set role to “Professor” if you plan to post in News.
      </Text>
    </View>
  );
}

/* ---------- small components ---------- */

function RowToggle({
  label,
  value,
  onChange,
  scheme,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  scheme: "light" | "dark" | null | undefined;
}) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        ios_backgroundColor={scheme === "dark" ? "#27272a" : "#e5e7eb"}
        trackColor={{ false: "#d4d4d8", true: "#34d399" }}
        thumbColor={value ? EMERALD : "#f4f3f4"}
      />
    </View>
  );
}

/* ---------- styles ---------- */

function makeStyles(c: {
  bg: string;
  card: string;
  border: string;
  text: string;
  sub: string;
  accent: string;
  chipBg: string;
  chipText: string;
  avatarBg: string;
}) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: c.bg,
      paddingTop: Platform.select({ android: (StatusBar.currentHeight || 0) + 8, ios: 12 }),
    },
    header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
    kicker: { color: c.sub, fontSize: 12, marginBottom: 2 },
    title: { color: c.text, fontSize: 22, fontWeight: "700" },

    card: {
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 16,
      padding: 14,
      marginHorizontal: 16,
      marginBottom: 12,
      ...Platform.select({
        ios: { shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
        android: { elevation: 1.5 },
      }),
    },

    avatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "flex-start",
    },
    avatarText: { color: "#0b0f14", fontWeight: "800", fontSize: 22 },

    label: { color: c.sub, fontSize: 12, marginTop: 8, marginBottom: 6 },
    input: {
      color: c.text,
      backgroundColor: c.bg === "#F3F4F6" ? "#FFFFFF" : "#0B0F14",
      borderColor: c.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 6,
    },
    textarea: { minHeight: 90, textAlignVertical: "top" },

    segment: {
      marginTop: 8,
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 12,
      padding: 4,
      flexDirection: "row",
      justifyContent: "space-between",
    },
    segmentBtn: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 8,
      alignItems: "center",
      marginHorizontal: 2,
    },
    segmentText: { color: c.text, fontSize: 12 },

    cardTitle: { color: c.text, fontSize: 16, fontWeight: "600", marginBottom: 6 },

    actionsRow: {
      flexDirection: "row",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    primaryBtn: {
      flex: 1,
      backgroundColor: c.accent,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: "center",
    },
    primaryBtnText: { color: "white", fontWeight: "700" },
    secondaryBtn: {
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: c.bg === "#F3F4F6" ? "#F4F4F5" : "#27272a",
    },
    secondaryBtnText: { color: c.text, fontWeight: "600" },

    footerHint: {
      color: c.sub,
      fontSize: 12,
      paddingHorizontal: 16,
      paddingBottom: 16,
      paddingTop: 4,
    },
  });
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  label: { color: "#9CA3AF", fontSize: 14 },
});
