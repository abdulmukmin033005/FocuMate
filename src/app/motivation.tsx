import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '../state/UserContext';

const SUGGESTIONS = [
  'Mulai dari satu langkah kecil. Konsistensi akan membawamu lebih jauh.',
  'Fokus pada proses, bukan kesempurnaan. Selesaikan satu hal pada satu waktu.',
  'Kamu tidak harus cepat; yang penting terus bergerak maju.',
  'Istirahat sejenak, tarik napas, lalu lanjutkan dengan pikiran yang lebih jernih.',
  'Kemajuan kecil hari ini tetaplah kemajuan. Hargai usahamu.',
];

export default function MotivationScreen() {
  const router = useRouter();
  const { motivationText, updateProfile } = useUser();
  const [draft, setDraft] = useState(motivationText);
  const [saved, setSaved] = useState(false);

  const saveMotivation = () => {
    const text = draft.trim();
    if (!text) return;

    updateProfile({ motivationText: text });
    setDraft(text);
    setSaved(true);
  };

  const chooseSuggestion = () => {
    const choices = SUGGESTIONS.filter((text) => text !== draft.trim());
    const next = choices[Math.floor(Math.random() * choices.length)] ?? SUGGESTIONS[0];
    setDraft(next);
    setSaved(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>Ruang Fokus</Text>
        <Text style={styles.title} accessibilityRole="header">Motivasi Harian</Text>
        <Text style={styles.description}>
          Tulis kalimat penyemangatmu sendiri atau pilih inspirasi, lalu simpan untuk ditampilkan kembali.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Motivasi tersimpan</Text>
          <Text style={styles.quote}>“{motivationText}”</Text>
        </View>

        <View style={styles.editorCard}>
          <Text style={styles.cardLabel}>Ubah teks motivasi</Text>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={(text) => {
              setDraft(text);
              setSaved(false);
            }}
            placeholder="Tulis motivasi untuk hari ini..."
            placeholderTextColor="#64748B"
            multiline
            maxLength={240}
            textAlignVertical="top"
            accessibilityLabel="Teks motivasi harian"
          />
          <Text style={styles.counter}>{draft.length}/240</Text>

          <Pressable style={styles.secondaryButton} onPress={chooseSuggestion}>
            <Text style={styles.secondaryButtonText}>Pilih inspirasi lain</Text>
          </Pressable>
          <Pressable
            style={[styles.primaryButton, !draft.trim() && styles.disabledButton]}
            onPress={saveMotivation}
            disabled={!draft.trim()}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>Simpan Motivasi</Text>
          </Pressable>
          {saved ? <Text style={styles.success}>Motivasi berhasil disimpan.</Text> : null}
        </View>

        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>Kembali ke beranda</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 24, paddingBottom: 48, gap: 16, width: '100%', maxWidth: 720, alignSelf: 'center' },
  eyebrow: { color: '#38BDF8', fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  title: { color: '#F8FAFC', fontSize: 28, fontWeight: '800' },
  description: { color: '#94A3B8', fontSize: 14, lineHeight: 21 },
  card: { backgroundColor: '#111827', borderColor: '#334155', borderWidth: 1, borderRadius: 20, padding: 20, gap: 12 },
  editorCard: { backgroundColor: '#111827', borderColor: '#334155', borderWidth: 1, borderRadius: 20, padding: 20, gap: 12 },
  cardLabel: { color: '#CBD5E1', fontSize: 14, fontWeight: '700' },
  quote: { color: '#F8FAFC', fontSize: 19, lineHeight: 29, fontWeight: '600' },
  input: { minHeight: 130, backgroundColor: '#0F172A', borderColor: '#334155', borderWidth: 1, borderRadius: 14, padding: 14, color: '#F8FAFC', fontSize: 15, lineHeight: 22 },
  counter: { color: '#64748B', fontSize: 12, textAlign: 'right', marginTop: -8 },
  secondaryButton: { borderWidth: 1, borderColor: '#38BDF8', borderRadius: 14, paddingVertical: 13, alignItems: 'center' },
  secondaryButtonText: { color: '#38BDF8', fontSize: 14, fontWeight: '700' },
  primaryButton: { backgroundColor: '#38BDF8', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  disabledButton: { opacity: 0.45 },
  primaryButtonText: { color: '#082F49', fontSize: 14, fontWeight: '800' },
  success: { color: '#4ADE80', fontSize: 13, textAlign: 'center' },
  backButton: { alignItems: 'center', paddingVertical: 12 },
  backText: { color: '#94A3B8', fontSize: 14, fontWeight: '600' },
});
