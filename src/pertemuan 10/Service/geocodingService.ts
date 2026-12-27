import * as Location from "expo-location";

export const getAddressFromCoordinates = async (
  latitude: number,
  longitude: number
) => {
  try {
    const result = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    if (result.length === 0) {
      return "Alamat tidak ditemukan";
    }

    const address = result[0];

    return [
      address.name,
      address.street,
      address.district,
      address.city,
      address.region,
      address.postalCode,
      address.country,
    ]
      .filter(Boolean)
      .join(", ");
  } catch {
    throw new Error("Gagal mendapatkan alamat lokasi");
  }
};