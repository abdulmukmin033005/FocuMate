import { useState } from "react";
import {
    ActivityIndicator, Alert, StyleSheet,
    Text, TextInput, TouchableOpacity,
    View,
} from "react-native";
import { supabase } from "../../lib/supabase";

export default function Notes() {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    const text = content.trim();
    if (!text) return Alert.alert("Gagal", "Catatan tidak boleh kosong.");

    setLoading(true);
    const { error } = await supabase.from("notes").insert([{ content: text }]);
    setLoading(false);

    if (error) {
      Alert.alert("Gagal", error.message);
    } else {
      Alert.alert("Berhasil", "Catatan tersimpan!");
      setContent("");
    }
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>Catatan Baru</Text>
      <TextInput
        style={s.input}
        placeholder="Tulis catatan..."
        value={content}
        onChangeText={setContent}
        multiline
      />
      <TouchableOpacity
        style={[s.btn, loading && { opacity: 0.6 }]}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Simpan</Text>}
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 12 },
  input: { borderWidth: 1, borderColor: "#999", borderRadius: 8, padding: 12, minHeight: 100, textAlignVertical: "top" },
  btn: { backgroundColor: "#2b4ea2", padding: 14, borderRadius: 8, marginTop: 12, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "bold" },
});
