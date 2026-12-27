import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function DemoScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hello World</Text>
      <Text style={styles.description}>Halaman ini dibuka dari notifikasi FocusMate.</Text>

      <Pressable
        style={styles.button}
        onPress={() => router.push('/pengingat')}
        accessibilityRole="button"
        accessibilityLabel="Buka pengaturan notifikasi"
      >
        <Text style={styles.buttonText}>Buka Pengaturan Notifikasi</Text>
      </Pressable>

      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Kembali"
      >
        <Text style={styles.backText}>Kembali</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F5F7FA',
  },
  title: {
    color: '#222222',
    fontSize: 32,
    fontWeight: '800',
  },
  description: {
    marginTop: 10,
    marginBottom: 24,
    color: '#64748B',
    fontSize: 15,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#2563EB',
    paddingVertical: 14,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  backButton: {
    marginTop: 12,
    padding: 12,
  },
  backText: {
    color: '#2563EB',
    fontWeight: '700',
  },
});
