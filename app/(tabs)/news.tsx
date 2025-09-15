import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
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

type NewsItem = {
  id: string;
  title: string;
  body: string;
  createdAt: string; // ISO
  author: "professor" | "system";
};

const EMERALD = "#10B981";
const STORAGE_KEY = "@campus_news_items_v1";

export default function NewsScreen() {
  const scheme = useColorScheme();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [search, setSearch] = useState("");
  const [profMode, setProfMode] = useState(false);

  // compose state (visible only in professor mode)
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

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

  // load on mount
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setNews(JSON.parse(raw));
      } catch (e) {
        console.warn("Failed to load news", e);
      }
    })();
  }, []);

  const saveNews = async (items: NewsItem[]) => {
    setNews(items);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn("Failed to save news", e);
    }
  };

  const postNews = async () => {
    const t = title.trim();
    const b = body.trim();
    if (!t || !b) {
      Alert.alert("Missing info", "Please enter both a title and the news content.");
      return;
    }
    const item: NewsItem = {
      id: Date.now().toString(),
      title: t,
      body: b,
      createdAt: new Date().toISOString(),
      author: "professor",
    };
    const updated = [item, ...news].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    await saveNews(updated);
    setTitle("");
    setBody("");
  };

  const deleteNews = async (id: string) => {
    const updated = news.filter((n) => n.id !== id);
    await saveNews(updated);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return news;
    return news.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q)
    );
  }, [news, search]);

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.kicker}>Campus</Text>
        <Text style={styles.title}>News</Text>

        {/* Search */}
        <View style={styles.searchBox}>
          <TextInput
            placeholder="Search news…"
            placeholderTextColor={colors.sub}
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Professor mode toggle */}
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Professor mode</Text>
          <Switch
            value={profMode}
            onValueChange={setProfMode}
            ios_backgroundColor={scheme === "dark" ? "#27272a" : "#e5e7eb"}
            trackColor={{ false: "#d4d4d8", true: "#34d399" }}
            thumbColor={profMode ? EMERALD : "#f4f3f4"}
          />
        </View>
      </View>

      {/* Compose box (visible only in professor mode) */}
      {profMode && (
        <View style={styles.composeCard}>
          <Text style={styles.composeTitle}>Create news</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Headline"
            placeholderTextColor={colors.sub}
            style={styles.input}
          />
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Write the announcement..."
            placeholderTextColor={colors.sub}
            multiline
            style={[styles.input, styles.textarea]}
          />
          <Pressable onPress={postNews} style={styles.postBtn}>
            <Text style={styles.postBtnText}>Post</Text>
          </Pressable>
        </View>
      )}

      {/* Feed */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ color: colors.sub }}>
              {search ? "No news match your search." : "No news yet. Professors can post above."}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardTime}>
                {new Date(item.createdAt).toLocaleString()}
              </Text>
            </View>
            <Text style={styles.cardBody}>{item.body}</Text>

            {profMode && (
              <Pressable
                onPress={() =>
                  Alert.alert("Delete this post?", "This cannot be undone.", [
                    { text: "Cancel", style: "cancel" },
                    { text: "Delete", style: "destructive", onPress: () => deleteNews(item.id) },
                  ])
                }
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteBtnText}>Delete</Text>
              </Pressable>
            )}
          </View>
        )}
      />
    </View>
  );
}

/* ---------- styles ---------- */

function makeStyles(c: {
  bg: string; card: string; border: string; text: string; sub: string; accent: string; chipBg: string; chipText: string;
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
    searchInput: { color: c.text, paddingVertical: 12, fontSize: 16 },

    toggleRow: {
      marginTop: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    toggleLabel: { color: c.text, fontSize: 14 },

    composeCard: {
      marginHorizontal: 16,
      marginTop: 8,
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 16,
      padding: 12,
      ...Platform.select({
        ios: { shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
        android: { elevation: 2 },
      }),
    },
    composeTitle: { color: c.text, fontWeight: "600", marginBottom: 8 },
    input: {
      color: c.text,
      backgroundColor: c.bg === "#F3F4F6" ? "#FFFFFF" : "#0B0F14",
      borderColor: c.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 8,
    },
    textarea: { minHeight: 100, textAlignVertical: "top" },
    postBtn: {
      alignSelf: "flex-start",
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: c.accent,
    },
    postBtnText: { color: "white", fontWeight: "700" },

    listContent: { paddingHorizontal: 16, paddingBottom: 28 },

    card: {
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 16,
      padding: 14,
      marginBottom: 12,
      ...Platform.select({
        ios: { shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
        android: { elevation: 1.5 },
      }),
    },
    cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
    cardTitle: { color: c.text, fontSize: 16, fontWeight: "600", paddingRight: 8, flex: 1 },
    cardTime: { color: c.accent, fontSize: 10 },
    cardBody: { color: c.sub, marginTop: 6, lineHeight: 20 },

    deleteBtn: {
      alignSelf: "flex-start",
      marginTop: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: c.bg === "#F3F4F6" ? "#F4F4F5" : "#27272a",
    },
    deleteBtnText: { color: c.text, fontSize: 12 },
    empty: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 40,
    },
  });
}
