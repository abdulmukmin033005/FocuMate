import { BatteryState, useBatteryLevel, useBatteryState } from 'expo-battery';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function BatteryScreen() {
  const router = useRouter();
  const batteryLevel = useBatteryLevel();
  const batteryState = useBatteryState();

  const status =
    batteryState === BatteryState.CHARGING
      ? 'Sedang Mengisi'
      : batteryState === BatteryState.FULL
        ? 'Baterai Penuh'
        : batteryState === BatteryState.UNPLUGGED
          ? 'Tidak Mengisi'
          : 'Tidak Diketahui';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Informasi Baterai</Text>

      <Text style={styles.level}>
        {batteryLevel < 0 ? 'Tidak tersedia' : `${Math.round(batteryLevel * 100)}%`}
      </Text>

      <Text style={styles.status}>Status: {status}</Text>

      <Pressable style={styles.button} onPress={() => router.back()}>
        <Text style={styles.buttonText}>Kembali</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  level: {
    fontSize: 45,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  status: {
    fontSize: 16,
    marginTop: 15,
  },
  button: {
    marginTop: 24,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

