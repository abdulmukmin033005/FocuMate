import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "../auth/AuthContext";
import { useAuthGuard } from "../auth/useAuthGuard";
import TaskItem, { Task } from "../components/Pertemuan 13/TaskItem";
import {
    cancelTaskReminder,
    restoreTaskReminder,
    scheduleTaskReminder,
} from "../services/taskReminderService";
import { loadTasks, saveTasks } from "../state/taskStorage";

/* eslint-disable react-hooks/set-state-in-effect */

export default function TasksScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDate, setNewTaskDate] = useState("");
  const [newTaskTime, setNewTaskTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState("");
  useAuthGuard();

  useEffect(() => {
    let active = true;
    const userId = user?.id;

    if (!userId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    loadTasks(userId)
      .then(async (savedTasks) => {
        if (active) setTasks(savedTasks);
        const restoredTasks = await Promise.all(savedTasks.map(async (task) => {
          if (!task.dueAt || task.done || new Date(task.dueAt).getTime() <= Date.now()) return task;
          try {
            const reminderId = await restoreTaskReminder(task.id, task.title, task.dueAt, task.reminderId ?? undefined);
            return { ...task, reminderId };
          } catch {
            return task;
          }
        }));
        if (active) setTasks(restoredTasks);
      })
      .catch(() => {
        if (active) setStorageError("Tugas tidak dapat dimuat dari penyimpanan.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (loading || !user?.id) return;

    saveTasks(user.id, tasks).catch(() => {
      setStorageError("Perubahan tugas gagal disimpan. Coba lagi.");
    });
  }, [loading, tasks, user?.id]);

  const handleAddTask = useCallback(async () => {
    const title = newTaskTitle.trim();
    if (!title) return;

    const dueAt = makeDeadline(newTaskDate, newTaskTime);
    if (dueAt === undefined) {
      setStorageError("Isi deadline dengan tanggal YYYY-MM-DD dan waktu HH:mm, atau kosongkan keduanya.");
      return;
    }
    if (dueAt && new Date(dueAt).getTime() <= Date.now()) {
      setStorageError("Deadline harus berada di waktu yang akan datang.");
      return;
    }

    const task: Task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      done: false,
      dueAt: dueAt ?? undefined,
    };
    setTasks((previous) => [...previous, task]);
    setNewTaskTitle("");
    setNewTaskDate("");
    setNewTaskTime("");
    setStorageError("");
    if (dueAt) {
      try {
        const reminderId = await scheduleTaskReminder(task.id, task.title, dueAt);
        setTasks((previous) => previous.map((item) => item.id === task.id ? { ...item, reminderId } : item));
        if (!reminderId) setStorageError("Deadline tersimpan, tetapi izin notifikasi belum diberikan.");
      } catch {
        setStorageError("Deadline tersimpan, tetapi pengingat tidak dapat dijadwalkan.");
      }
    }
  }, [newTaskDate, newTaskTime, newTaskTitle]);

  const handleToggle = useCallback(
    (id: string) => {
      const task = tasks.find((item) => item.id === id);
      if (!task) return;
      const nextDone = !task.done;

      setTasks((prev) => prev.map((item) => item.id === id
        ? { ...item, done: nextDone, reminderId: nextDone ? null : item.reminderId }
        : item));

      if (nextDone) {
        void cancelTaskReminder(task.reminderId).catch(() => undefined);
      } else if (task.dueAt && new Date(task.dueAt).getTime() > Date.now()) {
        void scheduleTaskReminder(task.id, task.title, task.dueAt).then((reminderId) => {
          setTasks((prev) => prev.map((item) => item.id === id && !item.done
            ? { ...item, reminderId }
            : item));
        }).catch(() => setStorageError("Tugas aktif kembali, tetapi pengingat gagal dijadwalkan."));
      }
    },
    [tasks]
  );

  const handleRename = useCallback(
    (id: string, title: string) => {
      const task = tasks.find((item) => item.id === id);
      setTasks((prev) => prev.map((item) => item.id === id ? { ...item, title, reminderId: null } : item));
      void (async () => {
        if (task?.reminderId) await cancelTaskReminder(task.reminderId).catch(() => undefined);
        if (task?.dueAt && !task.done && new Date(task.dueAt).getTime() > Date.now()) {
          const reminderId = await scheduleTaskReminder(id, title, task.dueAt);
          setTasks((prev) => prev.map((item) => item.id === id && item.title === title
            ? { ...item, reminderId }
            : item));
        }
      })().catch(() => setStorageError("Nama tugas diubah, tetapi pengingat gagal diperbarui."));
      setStorageError("");
    },
    [tasks]
  );

  const handleDelete = useCallback((id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (task?.reminderId) void cancelTaskReminder(task.reminderId).catch(() => undefined);
    setTasks((prev) => prev.filter((task) => task.id !== id));
    setStorageError("");
  }, [tasks]);

  const handleSetDeadline = useCallback((id: string, dueAt: string | null) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    setTasks((prev) => prev.map((item) => item.id === id
      ? { ...item, dueAt: dueAt ?? undefined, reminderId: null }
      : item));
    setStorageError("");

    void (async () => {
      if (task.reminderId) await cancelTaskReminder(task.reminderId).catch(() => undefined);
      if (dueAt && !task.done) {
        const reminderId = await scheduleTaskReminder(id, task.title, dueAt);
        setTasks((prev) => prev.map((item) => item.id === id && item.dueAt === dueAt && !item.done
          ? { ...item, reminderId }
          : item));
        if (!reminderId) setStorageError("Deadline tersimpan, tetapi izin notifikasi belum diberikan.");
      }
    })().catch(() => setStorageError("Deadline tersimpan, tetapi pengingat tidak dapat dijadwalkan."));
  }, [tasks]);

  const doneCount = useMemo(
    () => tasks.filter((task) => task.done).length,
    [tasks]
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Fitur</Text>
        <Text style={styles.title} accessibilityRole="header">
          Daftar Tugas
        </Text>
        <Text style={styles.description}>
          Tambahkan tugas dan deadline. Pengingat akan muncul saat tenggat tiba.
        </Text>
        <Text style={styles.doneCount}>
          {doneCount} dari {tasks.length} tugas selesai
        </Text>
      </View>

      <View style={styles.addTaskRow}>
        <TextInput
          style={styles.addTaskInput}
          value={newTaskTitle}
          onChangeText={setNewTaskTitle}
          onSubmitEditing={handleAddTask}
          placeholder="Contoh: Baca materi kuliah"
          placeholderTextColor="#94A3B8"
          returnKeyType="done"
          maxLength={100}
          accessibilityLabel="Nama tugas baru"
        />
        <Pressable
          style={[styles.addButton, !newTaskTitle.trim() && styles.disabledButton]}
          onPress={handleAddTask}
          disabled={!newTaskTitle.trim()}
          accessibilityRole="button"
          accessibilityLabel="Tambah tugas"
        >
          <Text style={styles.buttonText}>Tambah</Text>
        </Pressable>
      </View>

      <View style={styles.deadlineRow}>
        <TextInput
          style={styles.deadlineInput}
          value={newTaskDate}
          onChangeText={setNewTaskDate}
          placeholder="Tanggal YYYY-MM-DD (opsional)"
          placeholderTextColor="#94A3B8"
          maxLength={10}
          accessibilityLabel="Tanggal deadline tugas baru"
        />
        <TextInput
          style={styles.timeInput}
          value={newTaskTime}
          onChangeText={setNewTaskTime}
          placeholder="HH:mm"
          placeholderTextColor="#94A3B8"
          maxLength={5}
          accessibilityLabel="Waktu deadline tugas baru"
        />
      </View>
      <Text style={styles.reminderHint}>Contoh: 2026-12-31 dan 17:00. Di web, tab browser harus tetap terbuka agar notifikasi muncul.</Text>

      {storageError ? <Text style={styles.errorText}>{storageError}</Text> : null}

      <View style={styles.taskList}>
        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" accessibilityLabel="Memuat tugas" />
        ) : tasks.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada tugas. Tambahkan tugas pertama di atas.</Text>
        ) : (
          <FlatList
            data={tasks}
            keyExtractor={(task) => task.id}
            renderItem={({ item }) => (
              <TaskItem
                id={item.id}
                title={item.title}
                done={item.done}
                dueAt={item.dueAt}
                onToggle={handleToggle}
                onRename={handleRename}
                onDelete={handleDelete}
                onSetDeadline={handleSetDeadline}
              />
            )}
            initialNumToRender={10}
            windowSize={5}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      <Pressable
        style={styles.button}
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        accessibilityHint="Kembali ke halaman utama"
      >
        <Text style={styles.buttonText}>Kembali</Text>
      </Pressable>
    </View>
  );
}

function makeDeadline(dateValue: string, timeValue: string): string | null | undefined {
  const dateText = dateValue.trim();
  const timeText = timeValue.trim();
  if (!dateText && !timeText) return null;

  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText);
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(timeText);
  if (!dateMatch || !timeMatch) return undefined;

  const [, year, month, day] = dateMatch;
  const [, hours, minutes] = timeMatch;
  const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hours), Number(minutes));
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day) ||
    Number(hours) > 23 ||
    Number(minutes) > 59
  ) return undefined;

  return date.toISOString();
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 30,
    backgroundColor: "#F7FAFF",
  },
  header: {
    width: "100%",
    maxWidth: 600,
    alignItems: "center",
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#F39C12",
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
    marginBottom: 8,
  },
  doneCount: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 16,
  },
  taskList: {
    width: "100%",
    maxWidth: 600,
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E8F1FF",
    paddingVertical: 8,
    paddingHorizontal: 18,
    marginBottom: 16,
  },
  addTaskRow: {
    width: "100%",
    maxWidth: 600,
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  addTaskInput: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: "#0F172A",
    fontSize: 14,
  },
  addButton: {
    backgroundColor: "#F39C12",
    paddingHorizontal: 16,
    justifyContent: "center",
    borderRadius: 12,
  },
  deadlineRow: {
    width: "100%",
    maxWidth: 600,
    flexDirection: "row",
    gap: 8,
    marginBottom: 4,
  },
  deadlineInput: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: "#0F172A",
    fontSize: 13,
  },
  timeInput: {
    width: 82,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    color: "#0F172A",
    fontSize: 13,
  },
  reminderHint: {
    width: "100%",
    maxWidth: 600,
    color: "#64748B",
    fontSize: 11,
    marginBottom: 10,
  },
  disabledButton: {
    opacity: 0.5,
  },
  emptyText: {
    color: "#64748B",
    textAlign: "center",
    paddingVertical: 28,
    lineHeight: 21,
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 13,
    marginBottom: 8,
  },
  button: {
    backgroundColor: "#F39C12",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
});