// app/(tabs)/index.tsx
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

type Event = { id: string; title: string; time: string; location: string; tag?: string };
type ScheduleItem = { id: string; course: string; time: string; room: string };
type Announcement = { id: string; title: string; body: string };

const UPCOMING_EVENTS: Event[] = [
  { id: "e1", title: "Hackathon Kickoff", time: "Fri • 6:00 PM", location: "Engineering Hall", tag: "Tech" },
  { id: "e2", title: "Career Fair",       time: "Mon • 10:00 AM", location: "MAC Center",       tag: "Careers" },
  { id: "e3", title: "AI Club Meetup",    time: "Wed • 5:30 PM",  location: "Room 100",          tag: "Club" },
];

const TODAY_SCHEDULE: ScheduleItem[] = [
  { id: "s1", course: "Data Mining",        time: "9:30–10:50 AM", room: "NH 210" },
  { id: "s2", course: "Secure Programming", time: "12:00–1:20 PM", room: "ERB 245" },
  { id: "s3", course: "Project Work",       time: "3:00–5:00 PM",  room: "Library L3" },
];

const ANNOUNCEMENTS: Announcement[] = [
  { id: "a1", title: "Wi-Fi Maintenance", body: "Brief downtime Sun 2–3 AM. Plan ahead." },
  { id: "a2", title: "Scholarships Due",  body: "Submit in portal by Sep 30." },
  { id: "a3", title: "Parking Update",    body: "Lot F closed this weekend for event setup." },
];

const EMERALD = "#10B981";

export default function Home() {
  const scheme = useColorScheme();
  const [query, setQuery] = useState("");

  const colors =
    scheme === "dark"
      ? {
          bg: "#0B0F14",
          card: "#111827",
          border: "#1F2937",
          text: "#F3F4F6",
          sub: "#9CA3AF",
          accentBg: "rgba(16,185,129,0.12)",
          accentText: "#86efac",
          chipText: "#86efac",
        }
      : {
          bg: "#F3F4F6",
          card: "#FFFFFF",
          border: "#E5E7EB",
          text: "#111827",
          sub: "#6B7280",
          accentBg: "rgba(16,185,129,0.1)",
          accentText: "#065f46",
          chipText: "#065f46",
        };

  const styles = useMemo(() => makeStyles(colors), [scheme]);

  const onSearchFocus = () => router.push("/(tabs)/news");

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.kicker}>Welcome</Text>
        <Text style={styles.title}>Campus Hub</Text>

        {/* Search */}
        <View style={styles.searchBox}>
          <TextInput
            placeholder="Search events, classes, or news"
            placeholderTextColor={colors.sub}
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            onFocus={onSearchFocus}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Actions (keep this heading as-is) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Quick actions</Text>
        </View>
        <View style={styles.quickRow}>
          <QuickTile
            label="Events"
            tint={EMERALD}
            onPress={() => router.push("/(tabs)/events")}
          />
          <QuickTile
            label="Schedule"
            tint="#111827"
            onPress={() => router.push("/(tabs)/schedule")}
          />
          <QuickTile
            label="News"
            tint="#059669"
            onPress={() => router.push("/(tabs)/news")}
          />
        </View>

        {/* Upcoming Events (WHITE heading) */}
        <Section title="Upcoming events" onSeeAll={() => router.push("/(tabs)/events")} />
        <FlatList
          data={UPCOMING_EVENTS}
          keyExtractor={(e) => e.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: "/event/[id]", params: { id: item.id } })}
              style={[styles.card, { width: 260 }]}
            >
              {item.tag ? (
                <View style={[styles.chip, { backgroundColor: colors.accentBg }]}>
                  <Text style={[styles.chipText, { color: colors.chipText }]}>{item.tag}</Text>
                </View>
              ) : null}
              <Text numberOfLines={1} style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.muted}>{item.time}</Text>
              <Text style={styles.accent}>{item.location}</Text>
            </Pressable>
          )}
        />

        {/* Today’s Schedule (WHITE heading) */}
        <Section title="Today’s schedule" />
        <View style={{ paddingHorizontal: 16 }}>
          {TODAY_SCHEDULE.map((s) => (
            <View key={s.id} style={styles.card}>
              <Text style={styles.cardTitle}>{s.course}</Text>
              <View style={styles.rowBetween}>
                <Text style={styles.muted}>{s.time}</Text>
                <Text style={styles.accent}>{s.room}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Announcements (WHITE heading) */}
        <Section title="Announcements" />
        <View style={{ paddingHorizontal: 16 }}>
          {ANNOUNCEMENTS.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => router.push("/(tabs)/news")}
              style={styles.card}
            >
              <Text style={styles.cardTitle}>{a.title}</Text>
              <Text style={styles.muted}>{a.body}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

/* ---------- components ---------- */

function Section({ title, onSeeAll }: { title: string; onSeeAll?: () => void }) {
  return (
    <View style={sectionStyles.headerRow}>
      <Text style={sectionStyles.titleWhite}>{title}</Text>
      {onSeeAll ? (
        <Pressable onPress={onSeeAll}>
          <Text style={sectionStyles.link}>See all</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function QuickTile({ label, onPress, tint }: { label: string; onPress: () => void; tint: string }) {
  return (
    <Pressable onPress={onPress} style={[quickStyles.tile, { backgroundColor: tint }]}>
      <View style={quickStyles.badge}>
        <Text style={quickStyles.badgeText}>{label.slice(0, 3).toUpperCase()}</Text>
      </View>
      <Text style={quickStyles.tileText}>{label}</Text>
    </Pressable>
  );
}

/* ---------- styles ---------- */

function makeStyles(c: {
  bg: string; card: string; border: string; text: string; sub: string; accentBg: string; accentText: string; chipText: string;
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

    searchBox: {
      marginTop: 12,
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 16,
      paddingHorizontal: 12,
    },
    searchInput: {
      color: c.text,
      paddingVertical: 12,
      fontSize: 16,
    },

    sectionHeaderRow: { paddingHorizontal: 16, marginTop: 16, marginBottom: 8 },
    sectionTitle: { color: c.text, fontSize: 16, fontWeight: "600" }, // Quick actions heading

    quickRow: {
      flexDirection: "row",
      gap: 12,
      paddingHorizontal: 16,
    },

    card: {
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 16,
      padding: 14,
      marginBottom: 12,
      ...Platform.select({
        ios: { shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
        android: { elevation: 2 },
      }),
    },
    cardTitle: {
      color: c.text,
      fontSize: 16,
      fontWeight: "600",
      marginTop: 4,
      marginBottom: 2,
    },
    muted: { color: c.sub, marginTop: 2 },
    accent: { color: EMERALD, marginTop: 2, fontWeight: "500" },

    rowBetween: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },

    chip: { alignSelf: "flex-start", borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
    chipText: { fontSize: 10, fontWeight: "600" },
  });
}

const sectionStyles = StyleSheet.create({
  headerRow: {
    paddingHorizontal: 16,
    marginTop: 18,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleWhite: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" }, // ← white subheadings
  link: { fontSize: 12, fontWeight: "600", color: EMERALD },
});

const quickStyles = StyleSheet.create({
  tile: {
    flex: 1,
    height: 96,
    borderRadius: 16,
    padding: 12,
    justifyContent: "space-between",
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  badgeText: { color: "white", fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  tileText: { color: "white", fontSize: 16, fontWeight: "600" },
});
