interface Coordinate {
  latitude: number;
  longitude: number;
}

export const checkGeofence = (
  userLocation: Coordinate,
  centerLocation: Coordinate,
  radius: number = 500
) => {
  const toRadians = (degree: number) =>
    (degree * Math.PI) / 180;

  const earthRadius = 6371000;

  const lat1 = toRadians(userLocation.latitude);
  const lat2 = toRadians(centerLocation.latitude);

  const deltaLat = toRadians(
    centerLocation.latitude - userLocation.latitude
  );

  const deltaLon = toRadians(
    centerLocation.longitude - userLocation.longitude
  );

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLon / 2) ** 2;

  const distance =
    2 *
    earthRadius *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return {
    distance: Math.round(distance),
    isInside: distance <= radius,
    status: distance <= radius ? "Enter" : "Exit",
  };
};