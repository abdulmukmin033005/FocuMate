import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../auth/AuthContext";
import { useAuthGuard } from "../auth/useAuthGuard";
import { useFocusTimer } from "../Pertemuan 13/useFocusTimer";
import { useMountLog } from "../Pertemuan 13/usePerformanceMonitor";
import {
    DEFAULT_FOCUS_MINUTES,
    FOCUS_MINUTE_STEP,
    loadFocusDuration,
    MAX_FOCUS_MINUTES,
    MIN_FOCUS_MINUTES,
    saveFocusDuration,
} from "../state/focusTimerStorage";

const DURATION_PRESETS = [15, 25, 30, 45, 50];

export default function TimerScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [durationMinutes, setDurationMinutes] = useState(DEFAULT_FOCUS_MINUTES);
  const [durationReady, setDurationReady] = useState(false);
  const [settingError, setSettingError] = useState("");
  const { label, running, start, pause, reset } = useFocusTimer(durationMinutes * 60);

  useAuthGuard();
  useMountLog("TimerScreen");

  useEffect(() => {
    let active = true;
    const userId = user?.id;

    if (!userId) return () => { active = false; };

    loadFocusDuration(userId)
      .then((minutes) => {
        if (active) setDurationMinutes(minutes);
      })
      .finally(() => {
        if (active) setDurationReady(true);
      });

    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    if (!durationReady || !user?.id) return;

    const timeout = setTimeout(() => {
      saveFocusDuration(user.id, durationMinutes).catch(() => {
        setSettingError("Pengaturan durasi gagal disimpan. Coba lagi.");
      });
    }, 200);

    return () => clearTimeout(timeout);
  }, [durationMinutes, durationReady, user?.id]);

  const updateDuration = (nextMinutes: number) => {
    if (running || !durationReady) return;
    setDurationMinutes(Math.max(MIN_FOCUS_MINUTES, Math.min(MAX_FOCUS_MINUTES, nextMinutes)));
    reset();
    setSettingError("");
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <Text style={styles.eyebrow}>Fitur</Text>
        <Text style={styles.title} accessibilityRole="header">Timer Fokus</Text>
        <Text style={styles.description}>
          Mulai sesi fokus Anda, atur durasi kerja, dan ambil jeda secara konsisten.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Sesi saat ini</Text>
          <Text style={styles.timerText}>{label}</Text>
        </View>

        <View style={styles.settingsCard}>
          <Text style={styles.settingsTitle}>Atur durasi fokus</Text>
          <Text style={styles.settingsDescription}>
            Pilih lama sesi dalam menit. Pengaturan disimpan untuk akun Anda.
          </Text>

          <View style={styles.durationControl}>
            <Pressable
              style={[styles.adjustButton, (running || !durationReady || durationMinutes <= MIN_FOCUS_MINUTES) && styles.disabledButton]}
              onPress={() => updateDuration(durationMinutes - FOCUS_MINUTE_STEP)}
              disabled={running || !durationReady || durationMinutes <= MIN_FOCUS_MINUTES}
              accessibilityRole="button"
              accessibilityLabel="Kurangi durasi 5 menit"
            >
              <Text style={styles.adjustButtonText}>−</Text>
            </Pressable>
            <Text style={styles.durationValue} accessibilityLiveRegion="polite">
              {durationReady ? durationMinutes : "—"}
              <Text style={styles.durationUnit}> menit</Text>
            </Text>
            <Pressable
              style={[styles.adjustButton, (running || !durationReady || durationMinutes >= MAX_FOCUS_MINUTES) && styles.disabledButton]}
              onPress={() => updateDuration(durationMinutes + FOCUS_MINUTE_STEP)}
              disabled={running || !durationReady || durationMinutes >= MAX_FOCUS_MINUTES}
              accessibilityRole="button"
              accessibilityLabel="Tambah durasi 5 menit"
            >
              <Text style={styles.adjustButtonText}>+</Text>
            </Pressable>
          </View>

          <View style={styles.presetsRow}>
            {DURATION_PRESETS.map((minutes) => (
              <Pressable
                key={minutes}
                style={[styles.presetButton, durationMinutes === minutes && styles.presetButtonSelected, (running || !durationReady) && styles.disabledButton]}
                onPress={() => updateDuration(minutes)}
                disabled={running || !durationReady}
                accessibilityRole="button"
                accessibilityState={{ selected: durationMinutes === minutes, disabled: running || !durationReady }}
                accessibilityLabel={`Atur durasi ${minutes} menit`}
              >
                <Text style={[styles.presetText, durationMinutes === minutes && styles.presetTextSelected]}>
                  {minutes} mnt
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.rangeHint}>Durasi dapat diatur dari 5 sampai 180 menit, dengan kenaikan 5 menit.</Text>
          {running ? <Text style={styles.runningHint}>Jeda timer untuk mengubah durasi.</Text> : null}
          {settingError ? <Text style={styles.settingError}>{settingError}</Text> : null}
        </View>

        <View style={styles.actionRow}>
          <Pressable
            style={[styles.button, !durationReady && styles.disabledButton]}
            onPress={running ? pause : start}
            disabled={!durationReady}
            accessibilityRole="button"
            accessibilityLabel={running ? "Jeda timer" : "Mulai timer"}
          >
            <Text style={styles.buttonText}>{!durationReady ? "Memuat..." : running ? "Jeda" : "Mulai"}</Text>
          </Pressable>

          <Pressable
            style={[styles.button, !durationReady && styles.disabledButton]}
            onPress={reset}
            disabled={!durationReady}
            accessibilityRole="button"
            accessibilityLabel="Reset timer"
          >
            <Text style={styles.buttonText}>Reset</Text>
          </Pressable>
        </View>

        <Pressable
          style={[styles.button, styles.backButton]}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          accessibilityHint="Kembali ke halaman utama"
        >
          <Text style={styles.buttonText}>Kembali</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

/* eslint-disable react-hooks/set-state-in-effect */

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 30,
    backgroundColor: "#F4F9FF",
  },
  container: {
    width: "100%",
    alignItems: "center",
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1565C0",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: "#475569",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  card: {
    width: "100%",
    maxWidth: 320,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#DDEBFF",
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    marginBottom: 24,
  },
  cardLabel: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 10,
  },
  settingsCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#DDEBFF",
    padding: 18,
    alignItems: "center",
    marginBottom: 20,
  },
  settingsTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 5,
  },
  settingsDescription: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 14,
  },
  durationControl: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    marginBottom: 14,
  },
  adjustButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAF2FF",
  },
  adjustButtonText: {
    color: "#1565C0",
    fontSize: 26,
    lineHeight: 30,
    fontWeight: "700",
  },
  durationValue: {
    minWidth: 120,
    textAlign: "center",
    color: "#0F172A",
    fontSize: 24,
    fontWeight: "800",
  },
  durationUnit: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "500",
  },
  presetsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginBottom: 10,
  },
  presetButton: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#FFFFFF",
  },
  presetButtonSelected: {
    backgroundColor: "#1565C0",
    borderColor: "#1565C0",
  },
  presetText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "700",
  },
  presetTextSelected: {
    color: "#FFFFFF",
  },
  disabledButton: {
    opacity: 0.45,
  },
  rangeHint: {
    color: "#64748B",
    fontSize: 11,
    textAlign: "center",
  },
  runningHint: {
    marginTop: 7,
    color: "#B45309",
    fontSize: 12,
    textAlign: "center",
  },
  settingError: {
    marginTop: 7,
    color: "#B91C1C",
    fontSize: 12,
    textAlign: "center",
  },
  timerText: {
    fontSize: 44,
    fontWeight: "800",
    color: "#1565C0",
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#1565C0",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButton: {
    marginTop: 0,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
});