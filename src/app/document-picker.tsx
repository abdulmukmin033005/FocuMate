import * as DocumentPicker from "expo-document-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuthGuard } from "../auth/useAuthGuard";

export default function DocumentScreen() {
  const router = useRouter();
  useAuthGuard();

  const [document, setDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);

  async function pickDocument() {
    const result = await DocumentPicker.getDocumentAsync({});
    if (!result.canceled) {
      setDocument(result.assets[0]);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lampiran Materi Belajar</Text>
      <Pressable style={styles.button} onPress={pickDocument}>
        <Text style={styles.buttonText}>Pilih Dokumen</Text>
      </Pressable>

      {document && (
        <View style={styles.result}>
          <Text style={styles.label}>Nama File</Text>
          <Text style={styles.value}>{document.name}</Text>
          <Text style={styles.label}>Ukuran</Text>
          <Text style={styles.value}>
            {document.size ? `${document.size} bytes` : "Tidak diketahui"}
          </Text>
          <Text style={styles.label}>MIME Type</Text>
          <Text style={styles.value}>{document.mimeType ?? "Tidak diketahui"}</Text>
          <Text style={styles.label}>URI</Text>
          <Text style={styles.uri}>{document.uri}</Text>
        </View>
      )}

      <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
        <Text style={{ color: "#2563EB", fontWeight: "bold", textAlign: "center" }}>
          Kembali ke Home
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", padding: 20, paddingTop: 60 },
  title: { fontSize: 26, fontWeight: "bold", color: "#1E293B", marginBottom: 16 },
  button: { backgroundColor: "#2563EB", padding: 15, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  result: { backgroundColor: "#fff", borderRadius: 12, padding: 18, marginTop: 20 },
  label: { fontSize: 13, color: "#64748B", marginTop: 12, fontWeight: "600" },
  value: { fontSize: 16, color: "#0F172A", fontWeight: "bold" },
  uri: { fontSize: 11, color: "#0F172A" },
});
