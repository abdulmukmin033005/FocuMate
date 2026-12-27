import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "../auth/AuthContext";
import { useAuthGuard } from "../auth/useAuthGuard";
import { DiaryEntry, loadDiaryEntries, saveDiaryEntries } from "../state/diaryStorage";

/* eslint-disable react-hooks/set-state-in-effect, react-hooks/preserve-manual-memoization */

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function DiaryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [highlight, setHighlight] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState("");
  useAuthGuard();

  useEffect(() => {
    let active = true;
    if (!user?.id) {
      queueMicrotask(() => {
        if (active) {
          setEntries([]);
          setLoading(false);
        }
      });
      return () => { active = false; };
    }

    loadDiaryEntries(user.id)
      .then((savedEntries) => {
        if (active) {
          setEntries(savedEntries);
          const today = savedEntries.find((entry) => entry.date === todayKey());
          if (today) {
            setHighlight(today.highlight);
            setContent(today.content);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [user?.id]);

  const selectedEntry = useMemo(
    () => entries.find((entry) => entry.date === selectedDate),
    [entries, selectedDate],
  );

  const saveEntry = async () => {
    if (!user?.id || saving) return;
    if (!highlight.trim() && !content.trim()) {
      setMessage("Tulis sorotan atau catatan sebelum menyimpan.");
      return;
    }

    setSaving(true);
    setMessage("");
    const nextEntry: DiaryEntry = {
      date: selectedDate,
      highlight: highlight.trim(),
      content: content.trim(),
      updatedAt: new Date().toISOString(),
    };
    const nextEntries = [nextEntry, ...entries.filter((entry) => entry.date !== selectedDate)]
      .sort((a, b) => b.date.localeCompare(a.date));

    try {
      await saveDiaryEntries(user.id, nextEntries);
      setEntries(nextEntries);
      setMessage("Catatan harian tersimpan.");
    } catch {
      setMessage("Catatan gagal disimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const deleteEntry = async () => {
    if (!user?.id || !selectedEntry || deleting) return;

    setDeleting(true);
    setMessage("");
    const nextEntries = entries.filter((entry) => entry.date !== selectedDate);
    try {
      await saveDiaryEntries(user.id, nextEntries);
      setEntries(nextEntries);
      setHighlight("");
      setContent("");
      setConfirmDelete(false);
      setMessage("Catatan harian dihapus.");
    } catch {
      setMessage("Catatan gagal dihapus. Coba lagi.");
    } finally {
      setDeleting(false);
    }
  };

  const openEntry = (entry: DiaryEntry) => {
    setSelectedDate(entry.date);
    setHighlight(entry.highlight);
    setContent(entry.content);
    setMessage("");
    setConfirmDelete(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.container}>
        <Text style={styles.eyebrow}>Jurnal pribadi</Text>
        <Text style={styles.title} accessibilityRole="header">Daily Diary</Text>
        <Text style={styles.subtitle}>Simpan satu sorotan dan cerita kecil dari setiap harimu.</Text>

        <View style={styles.editorCard}>
          <Text style={styles.dateLabel}>{formatDate(selectedDate)}</Text>
          <Text style={styles.sectionLabel}>Awal sorotan</Text>
          <Text style={styles.helper}>Apa hal paling berkesan atau paling kamu syukuri hari ini?</Text>
          <TextInput
            style={styles.highlightInput}
            value={highlight}
            onChangeText={setHighlight}
            placeholder="Contoh: Berhasil menyelesaikan tugas yang tertunda"
            placeholderTextColor="#94A3B8"
            maxLength={180}
            accessibilityLabel="Sorotan harian"
          />

          <Text style={[styles.sectionLabel, styles.diaryLabel]}>Ceritakan harimu</Text>
          <TextInput
            style={styles.diaryInput}
            value={content}
            onChangeText={setContent}
            placeholder="Tulis apa yang terjadi, bagaimana perasaanmu, atau rencana untuk besok..."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
            maxLength={5000}
            accessibilityLabel="Isi diary harian"
          />

          {message ? <Text style={message.includes("gagal") || message.includes("Tulis") ? styles.error : styles.success}>{message}</Text> : null}

          {confirmDelete ? (
            <View style={styles.confirmBox}>
              <Text style={styles.confirmText}>Hapus diary tanggal ini? Catatan yang dihapus tidak dapat dipulihkan.</Text>
              <View style={styles.confirmActions}>
                <Pressable
                  style={styles.cancelDeleteButton}
                  onPress={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  <Text style={styles.cancelDeleteText}>Batal</Text>
                </Pressable>
                <Pressable
                  style={[styles.deleteButton, deleting && styles.disabledButton]}
                  onPress={deleteEntry}
                  disabled={deleting}
                  accessibilityRole="button"
                  accessibilityLabel="Konfirmasi hapus diary"
                >
                  {deleting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.deleteButtonText}>Ya, hapus</Text>}
                </Pressable>
              </View>
            </View>
          ) : null}

          <View style={styles.editorActions}>
            {selectedDate !== todayKey() ? (
              <Pressable
                style={styles.secondaryButton}
                onPress={() => {
                  setSelectedDate(todayKey());
                  setHighlight("");
                  setContent("");
                  setMessage("");
                  setConfirmDelete(false);
                }}
              >
                <Text style={styles.secondaryButtonText}>Hari ini</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={[styles.saveButton, saving && styles.disabledButton]}
              onPress={saveEntry}
              disabled={saving || loading}
              accessibilityRole="button"
              accessibilityLabel="Simpan diary"
            >
              {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveButtonText}>Simpan diary</Text>}
            </Pressable>
            {selectedEntry && !confirmDelete ? (
              <Pressable
                style={styles.deleteAction}
                onPress={() => {
                  setConfirmDelete(true);
                  setMessage("");
                }}
                accessibilityRole="button"
                accessibilityLabel="Hapus diary tanggal ini"
              >
                <Text style={styles.deleteActionText}>Hapus</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Catatan sebelumnya</Text>
          {loading ? (
            <ActivityIndicator color="#2563EB" accessibilityLabel="Memuat diary" />
          ) : entries.length === 0 ? (
            <Text style={styles.emptyText}>Diary yang disimpan akan muncul di sini.</Text>
          ) : (
            entries.map((entry) => (
              <Pressable
                key={entry.date}
                style={[styles.entryCard, entry.date === selectedDate && styles.entryCardSelected]}
                onPress={() => openEntry(entry)}
                accessibilityRole="button"
                accessibilityLabel={`Buka diary tanggal ${formatDate(entry.date)}`}
              >
                <Text style={styles.entryDate}>{formatDate(entry.date)}</Text>
                <Text style={styles.entryHighlight} numberOfLines={1}>
                  {entry.highlight || entry.content}
                </Text>
                <Text style={styles.entryPreview} numberOfLines={2}>{entry.content}</Text>
              </Pressable>
            ))
          )}
        </View>

        <Pressable style={styles.backButton} onPress={() => router.back()} accessibilityRole="button">
          <Text style={styles.backText}>Kembali</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 32,
    backgroundColor: "#F4F9FF",
  },
  container: {
    width: "100%",
    maxWidth: 700,
  },
  eyebrow: {
    color: "#2563EB",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.4,
    textAlign: "center",
    textTransform: "uppercase",
  },
  title: {
    marginTop: 6,
    color: "#0F172A",
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 22,
    color: "#64748B",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  editorCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#DDEBFF",
    backgroundColor: "#FFFFFF",
  },
  dateLabel: {
    marginBottom: 20,
    color: "#334155",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
    textTransform: "capitalize",
  },
  sectionLabel: {
    color: "#0F172A",
    fontSize: 16,
    fontWeight: "800",
  },
  helper: {
    marginTop: 5,
    marginBottom: 10,
    color: "#64748B",
    fontSize: 12,
    lineHeight: 18,
  },
  highlightInput: {
    minHeight: 48,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    color: "#0F172A",
    fontSize: 14,
  },
  diaryLabel: {
    marginTop: 20,
    marginBottom: 9,
  },
  diaryInput: {
    minHeight: 150,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    color: "#0F172A",
    fontSize: 14,
    lineHeight: 21,
  },
  editorActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 14,
  },
  saveButton: {
    minWidth: 132,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#2563EB",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  secondaryButton: {
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#E2E8F0",
  },
  secondaryButtonText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "700",
  },
  deleteAction: {
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#FEF2F2",
  },
  deleteActionText: {
    color: "#B91C1C",
    fontSize: 14,
    fontWeight: "700",
  },
  confirmBox: {
    marginTop: 14,
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FFF7F7",
  },
  confirmText: {
    color: "#7F1D1D",
    fontSize: 13,
    lineHeight: 19,
  },
  confirmActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 10,
  },
  cancelDeleteButton: {
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: "#E2E8F0",
  },
  cancelDeleteText: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "700",
  },
  deleteButton: {
    minWidth: 92,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: "#DC2626",
  },
  deleteButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  disabledButton: {
    opacity: 0.6,
  },
  success: {
    marginTop: 10,
    color: "#15803D",
    fontSize: 13,
  },
  error: {
    marginTop: 10,
    color: "#B91C1C",
    fontSize: 13,
  },
  historySection: {
    marginTop: 26,
  },
  historyTitle: {
    marginBottom: 12,
    color: "#0F172A",
    fontSize: 19,
    fontWeight: "800",
  },
  emptyText: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    color: "#64748B",
    fontSize: 13,
    textAlign: "center",
  },
  entryCard: {
    marginBottom: 9,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  entryCardSelected: {
    borderColor: "#60A5FA",
    backgroundColor: "#EFF6FF",
  },
  entryDate: {
    color: "#2563EB",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  entryHighlight: {
    marginTop: 5,
    color: "#0F172A",
    fontSize: 14,
    fontWeight: "700",
  },
  entryPreview: {
    marginTop: 3,
    color: "#64748B",
    fontSize: 12,
    lineHeight: 18,
  },
  backButton: {
    alignSelf: "center",
    marginTop: 22,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  backText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "700",
  },
});
