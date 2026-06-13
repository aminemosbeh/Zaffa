// Distance Haversine en km
export function distanceKm(a, b) {
  if (a?.lat == null || a?.lng == null || b?.lat == null || b?.lng == null) return null;
  const R = 6371, toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

// Score de pertinence : note + preuve sociale + réactivité + proximité + premium
export function relevanceScore(v, userLoc) {
  let s = (v.ratingAvg - 4) * 50 + Math.log10((v.ratingCount || 0) + 1) * 10 + (v.responseRate - 80) * 0.4;
  if (v.premium) s += 18;
  if (userLoc) {
    const d = distanceKm(userLoc, v);
    if (d != null) s += Math.max(0, 22 - d / 2.5);
  }
  return s;
}
