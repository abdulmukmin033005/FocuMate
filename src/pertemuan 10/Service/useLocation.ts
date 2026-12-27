import { useState } from "react";
import { getAddressFromCoordinates } from "./geocodingService";
import { checkGeofence } from "./geofencingService";
import { getCurrentLocation } from "./locationService";

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number | null;
}

const GEOFENCE_CENTER = {
  latitude: -7.9666,
  longitude: 112.6326,
};

export const useLocation = () => {
  const [location, setLocation] =
    useState<LocationData | null>(null);

  const [address, setAddress] = useState("");
  const [geofence, setGeofence] = useState<{
    distance: number;
    isInside: boolean;
    status: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchLocation = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getCurrentLocation();
      setLocation(result);

      const addressResult = await getAddressFromCoordinates(
        result.latitude,
        result.longitude
      );
      setAddress(addressResult);

      const geofenceResult = checkGeofence(
        result,
        GEOFENCE_CENTER,
        500
      );

      setGeofence(geofenceResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengambil informasi lokasi"
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    location,
    address,
    geofence,
    loading,
    error,
    fetchLocation,
  };
};