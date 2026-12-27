
import { useRouter } from "expo-router";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useAuthGuard } from "../auth/useAuthGuard";

import LocationInfo from "../pertemuan 10/LocationInfo";
import LocationMap from "../pertemuan 10/LocationMap.web";
import { useLocation } from "../pertemuan 10/Service/useLocation";

export default function LocationScreen() {
  const router = useRouter();
  useAuthGuard();

  const {
  location,
  address,
  geofence,
  loading,
  error,
  fetchLocation,
} = useLocation();
  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        Focusmate Location
      </Text>

      <Text style={styles.description}>
        Temukan lokasi perangkat menggunakan GPS.
      </Text>

      <Pressable
        style={styles.button}
        onPress={fetchLocation}
        disabled={loading}
        accessibilityRole="button"
        accessibilityLabel="Ambil lokasi saya"
        accessibilityHint="Mengambil koordinat GPS perangkat"
        accessibilityState={{ disabled: loading, busy: loading }}
      >
        <Text style={styles.buttonText}>
          {loading ? "Mengambil Lokasi..." : "Ambil Lokasi Saya"}
        </Text>
      </Pressable>

      {loading && (
        <ActivityIndicator
          size="large"
          color="#2563EB"
          style={styles.loading}
        />
      )}

      {error !== "" && (
        <Text style={styles.error}>
          {error}
        </Text>
      )}

      <LocationInfo location={location} />
      <LocationMap location={location} />
      {location && (
  <View style={styles.infoContainer}>
    <Text style={styles.title}>Location Intelligence</Text>

    <Text style={styles.label}>Alamat Lokasi</Text>
    <Text style={styles.value}>
      {address || "Alamat belum tersedia"}
    </Text>

    <Text style={styles.label}>Geofence Radius</Text>
    <Text style={styles.value}>500 meter</Text>

    <Text style={styles.label}>Jarak dari Titik Pusat</Text>
    <Text style={styles.value}>
      {geofence
        ? `${geofence.distance} meter`
        : "Menghitung..."}
    </Text>

    <Text style={styles.label}>Status Geofence</Text>
    <Text style={styles.value}>
      {geofence
        ? geofence.status
        : "Belum terdeteksi"}
    </Text>
  </View>
)}
      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Kembali ke Home"
      >
        <Text style={styles.backButtonText}>
          Kembali ke Home
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1E293B",
  },
  description: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  loading: {
    marginTop: 20,
  },
  error: {
    color: "#DC2626",
    marginTop: 15,
    textAlign: "center",
  },
  backButton: {
    marginTop: 15,
    padding: 12,
    alignItems: "center",
  },
  backButtonText: {
    color: "#2563EB",
    fontWeight: "bold",
  },
  infoContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 18,
    marginTop: 20,
    elevation: 3,
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  label: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 12,
    marginBottom: 4,
    fontWeight: "600",
  },
  value: {
    fontSize: 16,
    color: "#0F172A",
    fontWeight: "bold",
  },
});