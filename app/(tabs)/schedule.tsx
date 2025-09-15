import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  SectionList,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";

type Slot = {
  id: string;
  course: string;
  type: "Lecture" | "Lab" | "Exam" | "Seminar";
  start: string; // ISO
  end: string;   // ISO
  room: string;
};

const EMERALD = "#10B981";

// ---- sample data across a few days ----
const NOW = new Date();
const iso = (d: Date) => d.toISOString();

const mk = (
  dayOffset: number,
  hour: number,
  minute: number,
  lenMin: number,
  partial: Partial<Slot>
): Slot => {
  const start = new Date(NOW);
  start.setDate(NOW.getDate() + dayOffset);
  start.setHours(hour, minute, 0, 0);
  const end = new Date(start.getTime() + lenMin * 60 * 1000);
  return {
    id: `${partial.course}-${start.getTime()}`,
    course: "Untitled",
    type: "Lecture",
    room: "TBD",
    ...partial,
    start: iso(start),
    end: iso(end),
  } as Slot;
};

const SLOTS: Slot[] = [
  mk(0, 9, 30, 80,  { course: "Data Mining",       room: "NH 210",  type: "Lecture" }),
  mk(0, 12, 0, 80,  { course: "Secure Programming",room: "ERB 245", type: "Lecture" }),
  mk(0, 15, 0, 120, { course: "Project Work",      room: "Library L3", type: "Seminar" }),

  mk(1, 10, 0, 60,  { course: "Career Workshop",   room: "MAC 2F",  type: "Seminar" }),
  mk(1, 14, 0, 120, { course: "Operating Systems Lab", room: "ERB 310", type: "Lab" }),

  mk(2, 8, 30, 80,  { course: "Linear Algebra",    room: "NH 105",  type: "Lecture" }),
  mk(2, 11, 0, 50,  { course: "AI Club Talk",      room: "Room 100",type: "Seminar" }),

  mk(3, 18, 0, 120, { course: "Evening Exam: DBMS",room: "Aud A",   type: "Exam" }),
];

type ViewMode = "Today" | "Tomorrow" | "This Week";
const MODES: ViewMode[] = ["Today", "Tomorrow", "This Week"];

// ---- helpers ----
const sameYMD = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const fmtTime = (d: Date) =>
  d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

const fmtDay = (d: Date) =>
  d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

export default function ScheduleScreen() {
  const scheme = useColorScheme();
  const [mode, setMode] = useState<ViewMode>("Today");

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
        };

  const styles = useMemo(() => makeStyles(colors), [scheme]);

  // filter data
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const filtered = useMemo(() => {
    if (mode === "Today") {
      return SLOTS.filter(s => sameYMD(new Date(s.start), today))
                  .sort((a,b) => +new Date(a.start) - +new Date(b.start));
    }
    if (mode === "Tomorrow") {
      return SLOTS.filter(s => sameYMD(new Date(s.start), tomorrow))
                  .sort((a,b) => +new Date(a.start) - +new Date(b.start));
    }
    // This Week = next 7 days (including today)
    const end = new Date(today);
    end.setDate(today.getDate() + 7);
    return SLOTS
      .filter(s => {
        const d = new Date(s.start);
        return d >= new Date(today.setHours(0,0,0,0)) && d <= end;
      })
      .sort((a,b) => +new Date(a.start) - +new Date(b.start));
  }, [mode]);

  // group for section list (week view)
  const sections = useMemo(() => {
    if (mode !== "This Week") return [];
    const map = new Map<string, Slot[]>();
    for (const s of filtered) {
      const d = new Date(s.start);
      const key = d.toDateString();
      map.set(key, [...(map.get(key) || []), s]);
    }
    return Array.from(map.entries()).map(([key, items]) => ({
      title: fmtDay(new Date(items[0].start)),
      data: items,
    }));
  }, [filtered, mode]);

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.kicker}>Campus</Text>
        <Text style={styles.title}>Schedule</Text>

        {/* Segmented control */}
        <View style={styles.segment}>
          {MODES.map(m => {
            const active = m === mode;
            return (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                style={[
                  styles.segmentBtn,
                  active && { backgroundColor: colors.accent },
                ]}
              >
                <Text style={[styles.segmentText, active && { color: "white", fontWeight: "700" }]}>
                  {m}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Content */}
      {mode === "This Week" ? (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderSectionHeader={({ section: { title } }) => (
            <Text style={styles.sectionHeader}>{title}</Text>
          )}
          renderItem={({ item }) => <SlotCard slot={item} styles={styles} />}
          ListEmptyComponent={<Empty styles={styles} text="No items this week." />}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => <SlotCard slot={item} styles={styles} />}
          ListEmptyComponent={
            <Empty
              styles={styles}
              text={mode === "Today" ? "Nothing scheduled for today." : "Nothing scheduled for tomorrow."}
            />
          }
        />
      )}
    </View>
  );
}

/* ---- card & empty components ---- */

function SlotCard({ slot, styles }: { slot: Slot; styles: ReturnType<typeof makeStyles> }) {
  const start = new Date(slot.start);
  const end = new Date(slot.end);
  return (
    <View style={styles.card}>
      <View style={styles.cardTopRow}>
        <Text style={styles.cardTitle}>{slot.course}</Text>
        <View style={styles.chip}>
          <Text style={styles.chipText}>{slot.type}</Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.metaText}>
          {fmtTime(start)} – {fmtTime(end)}
        </Text>
        <Text style={styles.metaRoom}>{slot.room}</Text>
      </View>
    </View>
  );
}

function Empty({ styles, text }: { styles: ReturnType<typeof makeStyles>; text: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

/* ---- styles ---- */

function makeStyles(c: {
  bg: string;
  card: string;
  border: string;
  text: string;
  sub: string;
  accent: string;
  chipBg: string;
  chipText: string;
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

    segment: {
      marginTop: 12,
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 14,
      padding: 4,
      flexDirection: "row",
      justifyContent: "space-between",
    },
    segmentBtn: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 10,
      alignItems: "center",
      marginHorizontal: 2,
    },
    segmentText: { color: c.text, fontSize: 12 },

    listContent: { paddingHorizontal: 16, paddingBottom: 28 },

    sectionHeader: {
      color: "#FFFFFF",
      fontWeight: "700",
      marginTop: 12,
      marginBottom: 6,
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
    cardTopRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
    cardTitle: { color: c.text, fontSize: 16, fontWeight: "600", flex: 1, paddingRight: 8 },
    chip: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: c.chipBg },
    chipText: { fontSize: 10, fontWeight: "700", color: c.chipText },

    metaRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
    metaText: { color: c.sub, fontSize: 13 },
    metaRoom: { color: c.accent, fontSize: 13, fontWeight: "600" },

    empty: { alignItems: "center", paddingVertical: 48 },
    emptyText: { color: c.sub },
  });
}
