import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUser } from "../state/UserContext";

/* eslint-disable react-hooks/set-state-in-effect */

export default function SettingsScreen() {
  const router = useRouter();
  const { displayName, theme, hydrated, updateProfile } = useUser();
  const [nameInput, setNameInput] = useState(displayName);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    const nextName = nameInput.trim();
    if (!nextName) return;

    updateProfile({ displayName: nextName });
    setSaved(true);
  };

  const selectTheme = (nextTheme: "light" | "dark") => {
    updateProfile({ theme: nextTheme });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>Akun</Text>
        <Text style={styles.title}>Pengaturan</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Nama Tampilan</Text>
          <TextInput
            style={styles.input}
            value={nameInput}
            onChangeText={(value) => {
              setNameInput(value);
              setSaved(false);
            }}
            placeholder="Masukkan nama"
            placeholderTextColor="#94A3B8"
          />

          <Pressable
            style={[styles.button, !nameInput.trim() && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={!nameInput.trim()}
          >
            <Text style={styles.buttonText}>Simpan Nama</Text>
          </Pressable>

          {saved ? <Text style={styles.successText}>Nama berhasil disimpan.</Text> : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Tema</Text>
          <View style={styles.themeRow}>
            {(["light", "dark"] as const).map((option) => {
              const active = theme === option;
              return (
                <Pressable
                  key={option}
                  style={[styles.themeButton, active && styles.themeButtonActive]}
                  onPress={() => selectTheme(option)}
                >
                  <Text style={[styles.themeText, active && styles.themeTextActive]}>
                    {option === "light" ? "Terang" : "Gelap"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={styles.statusText}>
          Status preferensi: {hydrated ? "tersimpan dan siap" : "memuat..."}
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => router.push('/push' as Parameters<typeof router.push>[0])}
        >
          <Text style={styles.buttonText}>Notifikasi Push</Text>
        </Pressable>

        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>Kembali</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0F172A" },
  content: { padding: 24, paddingBottom: 48, gap: 16 },
  eyebrow: { color: "#38BDF8", fontSize: 12, fontWeight: "700", letterSpacing: 1 },
  title: { color: "#F8FAFC", fontSize: 28, fontWeight: "800", marginBottom: 4 },
  card: { backgroundColor: "#111827", borderRadius: 20, borderWidth: 1, borderColor: "#334155", padding: 18, gap: 12 },
  cardTitle: { color: "#F8FAFC", fontSize: 16, fontWeight: "700" },
  input: { backgroundColor: "#0F172A", borderWidth: 1, borderColor: "#334155", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: "#F8FAFC" },
  button: { backgroundColor: "#38BDF8", borderRadius: 12, paddingVertical: 13, alignItems: "center" },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: "#082F49", fontSize: 14, fontWeight: "800" },
  successText: { color: "#4ADE80", fontSize: 13 },
  themeRow: { flexDirection: "row", gap: 10 },
  themeButton: { flex: 1, borderWidth: 1, borderColor: "#334155", borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  themeButtonActive: { borderColor: "#38BDF8", backgroundColor: "rgba(56,189,248,0.12)" },
  themeText: { color: "#94A3B8", fontWeight: "700" },
  themeTextActive: { color: "#38BDF8" },
  statusText: { color: "#94A3B8", fontSize: 13 },
  backButton: { alignItems: "center", paddingVertical: 10 },
  backText: { color: "#94A3B8", fontSize: 14 },
});
