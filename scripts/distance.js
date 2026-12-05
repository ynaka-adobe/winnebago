export default function distanceMiles(location, vehicle) {
  const { latitude, longitude } = vehicle;
  if (!location || latitude === null || longitude === null
    || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const deltaLat = radians(latitude - location.latitude);
  const deltaLon = radians(longitude - location.longitude);
  const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(radians(location.latitude))
    * Math.cos(radians(latitude)) * Math.sin(deltaLon / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - Math.min(1, a)));
}
