import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number | null;
}

interface LocationMapProps {
  location: LocationData | null;
}

export default function LocationMap({
  location,
}: LocationMapProps) {
  if (!location) {
    return (
      <View style={styles.emptyContainer}>
        <Text>
          Peta akan muncul setelah lokasi diperoleh.
        </Text>
      </View>
    );
  }

  const { latitude, longitude } = location;

  // Menentukan URL peta lokasi
  const mapUrl =
    `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Peta Lokasi Saya
      </Text>

      <Pressable
        style={styles.mapButton}
        onPress={() => Linking.openURL(mapUrl)}
        accessibilityRole="button"
        accessibilityLabel="Buka peta lokasi di OpenStreetMap"
      >
        <Text style={styles.mapButtonText}>Buka Peta Lokasi</Text>
      </Pressable>

      <Text style={styles.coordinate}>
        Latitude: {latitude}
      </Text>

      <Text style={styles.coordinate}>
        Longitude: {longitude}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 15,
    marginTop: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#1E293B",
  },
  emptyContainer: {
    margin: 15,
    padding: 20,
    backgroundColor: "#E2E8F0",
    borderRadius: 12,
  },
  coordinate: {
    marginTop: 8,
    color: "#475569",
    fontSize: 13,
  },
  mapButton: {
    marginTop: 10,
    backgroundColor: "#4CAF50",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  mapButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
