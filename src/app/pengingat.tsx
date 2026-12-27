import { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import * as Notifications from 'expo-notifications';
import {
  cancelDailyFocusReminder,
  scheduleDailyFocusReminder,
} from '../services/taskReminderService';

export default function NotificationScreen() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') {
      setActive(false);
      return;
    }

    Notifications.getAllScheduledNotificationsAsync()
      .then((scheduled) => {
        setActive(scheduled.some((item) => item.identifier === 'daily-focus'));
      })
      .catch(() => setActive(false));
  }, []);

  // Mengaktifkan notifikasi
  const handleActivate = async () => {
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Tidak Didukung', 'Notifikasi lokal belum tersedia pada versi web. Gunakan aplikasi Android fisik.');
        return;
      }

      const ok = await scheduleDailyFocusReminder(20, 0);

      if (!ok) {
        Alert.alert(
          'Izin Ditolak',
          'Aktifkan izin notifikasi pada pengaturan HP.'
        );
        return;
      }

      setActive(true);

      Alert.alert(
        'Berhasil',
        'Notifikasi harian berhasil diaktifkan!'
      );
    } catch (error) {
      Alert.alert(
        'Gagal',
        error instanceof Error ? error.message : 'Notifikasi tidak dapat diaktifkan.'
      );
    }
  };

  // Menonaktifkan notifikasi
  const handleCancel = async () => {
    try {
      await cancelDailyFocusReminder();
      setActive(false);

      Alert.alert(
        'Berhasil',
        'Notifikasi berhasil dinonaktifkan.'
      );
    } catch (error) {
      Alert.alert('Gagal', 'Tidak dapat membatalkan notifikasi.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Pengaturan Notifikasi
      </Text>

      <Text style={styles.description}>
        Atur pengingat agar kamu tidak lupa menyelesaikan
        aktivitas dan tugas harian.
      </Text>

      <View style={styles.card}>
        <Text style={styles.icon}>🔔</Text>

        <Text style={styles.cardTitle}>
          Pengingat Harian
        </Text>

        <Text style={styles.time}>
          Setiap hari pukul 20.00
        </Text>

        <Text style={styles.status}>
          Status: {active ? 'Aktif' : 'Tidak Aktif'}
        </Text>

        <TouchableOpacity
          style={styles.activateButton}
          onPress={handleActivate}
        >
          <Text style={styles.buttonText}>
            Aktifkan Notifikasi
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={handleCancel}
        >
          <Text style={styles.buttonText}>
            Batalkan Notifikasi
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 25,
    justifyContent: 'center',
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 10,
  },

  description: {
    fontSize: 15,
    color: '#666',
    marginBottom: 25,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 4,
  },

  icon: {
    fontSize: 45,
    marginBottom: 15,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  time: {
    fontSize: 15,
    color: '#666',
    marginTop: 10,
  },

  status: {
    fontSize: 16,
    marginTop: 15,
    marginBottom: 20,
    fontWeight: 'bold',
  },

  activateButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },

  cancelButton: {
    backgroundColor: '#DC2626',
    padding: 15,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
