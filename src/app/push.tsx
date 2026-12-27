import * as Clipboard from 'expo-clipboard';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { registerForPushNotifications } from '../pertemuan 11/notificationService';
import { cancelDailyFocusReminder, scheduleDailyFocusReminder } from '../services/taskReminderService';

export default function PushScreen() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('Token belum diambil.');

  const getToken = async () => {
    setLoading(true);
    setStatus('Mengambil token...');
    try {
      const result = await registerForPushNotifications();
      if (result) {
        setToken(result);
        setStatus('Token siap dipakai.');
      } else {
        setStatus('Gagal. Pakai HP fisik dan izinkan notifikasi.');
      }
    } catch (e) {
      setStatus(`Gagal: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  const copyToken = async () => {
    await Clipboard.setStringAsync(token);
    setStatus('Token disalin.');
  };

  // Notifikasi lokal 5 detik, untuk mengetes perutean tanpa Firebase
  const testNotification = async () => {
    try {
      let { status: permission } = await Notifications.getPermissionsAsync();
      if (permission !== 'granted') {
        permission = (await Notifications.requestPermissionsAsync()).status;
      }
      if (permission !== 'granted') {
        setStatus('Izin notifikasi belum diberikan.');
        return;
      }
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Tes FocusMate',
          body: 'Ketuk untuk membuka halaman demo.',
          data: { screen: 'demomd6' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
        },
      });
      setStatus('Notifikasi muncul dalam 5 detik.');
    } catch (e) {
      setStatus(`Gagal: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Notifikasi Push</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Token perangkat</Text>
          <Text style={styles.token} selectable>
            {token || '-'}
          </Text>

          <Pressable
            style={[styles.button, loading && styles.disabled]}
            onPress={getToken}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Ambil Token</Text>
          </Pressable>

          <Pressable
            style={[styles.button, !token && styles.disabled]}
            onPress={copyToken}
            disabled={!token}
          >
            <Text style={styles.buttonText}>Salin Token</Text>
          </Pressable>
        </View>

        <Pressable style={styles.button} onPress={testNotification}>
          <Text style={styles.buttonText}>Tes Notifikasi</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={async () => {
            const ok = await scheduleDailyFocusReminder(19, 0);
            setStatus(
              ok ? 'Pengingat harian aktif pukul 19.00.' : 'Pengingat harian gagal diaktifkan.'
            );
          }}
        >
          <Text style={styles.buttonText}>Aktifkan Pengingat Harian</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={async () => {
            await cancelDailyFocusReminder();
            setStatus('Pengingat harian dimatikan.');
          }}
        >
          <Text style={styles.buttonText}>Matikan Pengingat Harian</Text>
        </Pressable>

        <Text style={styles.status}>{status}</Text>

        <Pressable style={styles.back} onPress={() => router.back()}>
          <Text style={styles.status}>Kembali</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 24, paddingBottom: 48, gap: 16 },
  title: { color: '#F8FAFC', fontSize: 28, fontWeight: '800' },
  card: {
    backgroundColor: '#111827',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 18,
    gap: 12,
  },
  cardTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '700' },
  token: { color: '#38BDF8', fontSize: 13 },
  button: {
    backgroundColor: '#38BDF8',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  disabled: { opacity: 0.45 },
  buttonText: { color: '#082F49', fontSize: 14, fontWeight: '800' },
  status: { color: '#94A3B8', fontSize: 13 },
  back: { alignItems: 'center', paddingVertical: 10 },
});