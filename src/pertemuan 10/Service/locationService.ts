
import * as Location from "expo-location";

// Fungsi untuk mengambil lokasi perangkat
export const getCurrentLocation = async () => {
  // Meminta izin akses lokasi
  const { status } =
    await Location.requestForegroundPermissionsAsync();

  // Jika izin ditolak
  if (status !== "granted") {
    throw new Error("Izin akses lokasi ditolak");
  }

  // Mengambil lokasi GPS saat ini
  const location =
    await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

  // Mengembalikan data lokasi
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    accuracy: location.coords.accuracy,
  };
};
