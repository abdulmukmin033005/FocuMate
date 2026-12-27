import { memo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useRenderCount } from "../../Pertemuan 13/usePerformanceMonitor";

export type Task = {
  id: string;
  title: string;
  done: boolean;
  dueAt?: string;
  reminderId?: string | null;
};

type Props = {
  id: string;
  title: string;
  done: boolean;
  onToggle: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  dueAt?: string;
  onSetDeadline: (id: string, dueAt: string | null) => void;
};

function TaskItem({ id, title, done, dueAt, onToggle, onRename, onDelete, onSetDeadline }: Props) {
  // Hapus baris ini setelah selesai mengukur.
  useRenderCount(`TaskItem:${id}`);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editingDeadline, setEditingDeadline] = useState(false);
  const initialDeadline = dueAt ? new Date(dueAt) : null;
  const [dateDraft, setDateDraft] = useState(initialDeadline ? formatDateInput(initialDeadline) : "");
  const [timeDraft, setTimeDraft] = useState(initialDeadline ? formatTimeInput(initialDeadline) : "");
  const [deadlineError, setDeadlineError] = useState("");

  const saveTitle = () => {
    const nextTitle = draft.trim();
    if (!nextTitle) return;
    onRename(id, nextTitle);
    setDraft(nextTitle);
    setEditing(false);
  };

  const saveDeadline = () => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateDraft.trim());
    const timeMatch = /^(\d{2}):(\d{2})$/.exec(timeDraft.trim());
    if (!match || !timeMatch) {
      setDeadlineError("Gunakan tanggal YYYY-MM-DD dan waktu HH:mm.");
      return;
    }

    const [, year, month, day] = match;
    const [, hours, minutes] = timeMatch;
    const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hours), Number(minutes));
    if (
      date.getFullYear() !== Number(year) ||
      date.getMonth() !== Number(month) - 1 ||
      date.getDate() !== Number(day) ||
      Number(hours) > 23 ||
      Number(minutes) > 59
    ) {
      setDeadlineError("Tanggal atau waktu tidak valid.");
      return;
    }
    if (date.getTime() <= Date.now()) {
      setDeadlineError("Pilih deadline di waktu yang akan datang.");
      return;
    }

    onSetDeadline(id, date.toISOString());
    setDeadlineError("");
    setEditingDeadline(false);
  };

  const clearDeadline = () => {
    onSetDeadline(id, null);
    setDateDraft("");
    setTimeDraft("");
    setDeadlineError("");
    setEditingDeadline(false);
  };

  return (
    <View style={styles.row}>
      <Pressable
        style={styles.checkButton}
        onPress={() => onToggle(id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`Tandai ${title} ${done ? "belum selesai" : "selesai"}`}
      >
        <View style={[styles.checkbox, done && styles.checkboxChecked]}>
          {done ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>
      </Pressable>

      <View style={styles.details}>
        {editing ? (
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={saveTitle}
            returnKeyType="done"
            autoFocus
            maxLength={100}
            accessibilityLabel="Nama tugas baru"
          />
        ) : (
          <>
            <Text style={[styles.text, done && styles.textDone]}>{title}</Text>
            {dueAt ? <Text style={styles.deadlineText}>Deadline: {formatDeadline(dueAt)}</Text> : null}
          </>
        )}

        {editingDeadline ? (
          <View style={styles.deadlineEditor}>
            <TextInput
              style={styles.dateInput}
              value={dateDraft}
              onChangeText={setDateDraft}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#94A3B8"
              maxLength={10}
              accessibilityLabel="Tanggal deadline"
            />
            <TextInput
              style={styles.timeInput}
              value={timeDraft}
              onChangeText={setTimeDraft}
              placeholder="HH:mm"
              placeholderTextColor="#94A3B8"
              maxLength={5}
              accessibilityLabel="Waktu deadline"
            />
            <Pressable style={styles.actionButton} onPress={saveDeadline}>
              <Text style={styles.actionText}>Simpan</Text>
            </Pressable>
            {dueAt ? (
              <Pressable style={styles.actionButton} onPress={clearDeadline}>
                <Text style={styles.deleteText}>Hapus</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={styles.actionButton}
              onPress={() => {
                setEditingDeadline(false);
                setDeadlineError("");
              }}
            >
              <Text style={styles.cancelText}>Batal</Text>
            </Pressable>
            {deadlineError ? <Text style={styles.deadlineError}>{deadlineError}</Text> : null}
          </View>
        ) : null}

        <View style={styles.actions}>
          {editing ? (
            <>
              <Pressable style={styles.actionButton} onPress={saveTitle}>
                <Text style={styles.actionText}>Simpan nama</Text>
              </Pressable>
              <Pressable
                style={styles.actionButton}
                onPress={() => {
                  setDraft(title);
                  setEditing(false);
                }}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </Pressable>
            </>
          ) : confirmDelete ? (
            <>
              <Text style={styles.confirmText}>Hapus tugas ini?</Text>
              <Pressable style={styles.actionButton} onPress={() => onDelete(id)}>
                <Text style={styles.deleteText}>Ya, hapus</Text>
              </Pressable>
              <Pressable style={styles.actionButton} onPress={() => setConfirmDelete(false)}>
                <Text style={styles.cancelText}>Batal</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable
                style={styles.actionButton}
                onPress={() => {
                  setDraft(title);
                  setEditing(true);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Ubah nama ${title}`}
              >
                <Text style={styles.actionText}>Ubah</Text>
              </Pressable>
              <Pressable
                style={styles.actionButton}
                onPress={() => {
                  const date = dueAt ? new Date(dueAt) : null;
                  setDateDraft(date ? formatDateInput(date) : "");
                  setTimeDraft(date ? formatTimeInput(date) : "");
                  setEditingDeadline(true);
                }}
                accessibilityRole="button"
                accessibilityLabel={`${dueAt ? "Ubah" : "Atur"} deadline ${title}`}
              >
                <Text style={styles.actionText}>{dueAt ? "Ubah deadline" : "Atur deadline"}</Text>
              </Pressable>
              <Pressable
                style={styles.actionButton}
                onPress={() => setConfirmDelete(true)}
                accessibilityRole="button"
                accessibilityLabel={`Hapus ${title}`}
              >
                <Text style={styles.deleteText}>Hapus</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

function formatDateInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTimeInput(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function formatDeadline(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Props berupa nilai primitif + fungsi stabil, jadi hanya item yang
// berubah (done) yang dirender ulang saat satu tugas dicentang.
export default memo(TaskItem);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 10,
    gap: 6,
  },
  checkButton: {
    width: 30,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  checkbox: {
    width: 21,
    height: 21,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "#94A3B8",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    borderColor: "#F39C12",
    backgroundColor: "#F39C12",
  },
  checkmark: {
    color: "#FFFFFF",
    fontSize: 15,
    lineHeight: 18,
    fontWeight: "800",
  },
  text: {
    fontSize: 15,
    color: "#1E293B",
    flex: 1,
    flexShrink: 1,
  },
  textDone: {
    color: "#94A3B8",
    textDecorationLine: "line-through",
  },
  details: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  deadlineText: {
    color: "#64748B",
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
  },
  deadlineEditor: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  dateInput: {
    width: 112,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 7,
    color: "#1E293B",
    fontSize: 12,
  },
  timeInput: {
    width: 70,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 7,
    color: "#1E293B",
    fontSize: 12,
  },
  deadlineError: {
    color: "#B91C1C",
    fontSize: 12,
    flexBasis: "100%",
  },
  input: {
    flex: 1,
    minWidth: 80,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 7,
    color: "#1E293B",
    fontSize: 14,
  },
  actionButton: {
    paddingHorizontal: 5,
    paddingVertical: 7,
  },
  actionText: {
    color: "#2563EB",
    fontSize: 12,
    fontWeight: "700",
  },
  cancelText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
  },
  deleteText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "700",
  },
  confirmText: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "600",
  },
});