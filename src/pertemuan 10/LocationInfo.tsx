
import {
    StyleSheet,
    Text,
    View,
} from "react-native";

// Tipe data lokasi
interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number | null;
}

// Props yang diterima komponen
interface LocationInfoProps {
  location: LocationData | null;
}

export default function LocationInfo({
  location,
}: LocationInfoProps) {

  // Jika lokasi belum tersedia
  if (!location) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          Informasi Lokasi
        </Text>

        <Text style={styles.emptyText}>
          Lokasi belum tersedia.
          Silakan ambil lokasi terlebih dahulu.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Informasi Lokasi Focusmate
      </Text>

      <View style={styles.infoBox}>
        <Text style={styles.label}>
          Latitude
        </Text>
        <Text style={styles.value}>
          {location.latitude}
        </Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.label}>
          Longitude
        </Text>
        <Text style={styles.value}>
          {location.longitude}
        </Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.label}>
          Accuracy
        </Text>
        <Text style={styles.value}>
          {location.accuracy !== null
            ? `${location.accuracy.toFixed(2)} meter`
            : "Tidak tersedia"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    margin: 15,
    borderRadius: 12,
    elevation: 3,
  },

  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#222222",
    marginBottom: 15,
  },

  infoBox: {
    backgroundColor: "#F1F5F9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },

  label: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 5,
  },

  value: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2563EB",
  },

  emptyText: {
    fontSize: 14,
    color: "#64748B",
  },
});
