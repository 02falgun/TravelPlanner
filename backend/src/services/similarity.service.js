function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, value, index) => sum + value * (b[index] || 0), 0);
  const magA = Math.sqrt(a.reduce((sum, value) => sum + value * value, 0));
  const magB = Math.sqrt(b.reduce((sum, value) => sum + value * value, 0));
  if (!magA || !magB) return 0;
  return dot / (magA * magB);
}

function jaccardSimilarity(arrA, arrB) {
  const setA = new Set(arrA || []);
  const setB = new Set(arrB || []);
  const intersection = [...setA].filter((value) => setB.has(value)).length;
  const union = new Set([...setA, ...setB]).size;
  return union ? intersection / union : 0;
}

function overlapRatio(rangesA, rangesB) {
  if (!rangesA?.length || !rangesB?.length) return 0;

  let overlap = 0;
  let totalA = 0;

  for (const rangeA of rangesA) {
    const aStart = new Date(rangeA.start).getTime();
    const aEnd = new Date(rangeA.end).getTime();
    if (!aStart || !aEnd || aEnd <= aStart) continue;
    totalA += aEnd - aStart;

    for (const rangeB of rangesB) {
      const bStart = new Date(rangeB.start).getTime();
      const bEnd = new Date(rangeB.end).getTime();
      if (!bStart || !bEnd || bEnd <= bStart) continue;
      const start = Math.max(aStart, bStart);
      const end = Math.min(aEnd, bEnd);
      if (end > start) overlap += end - start;
    }
  }

  return totalA > 0 ? overlap / totalA : 0;
}

function haversineDistanceKm([lng1, lat1], [lng2, lat2]) {
  const toRad = (degrees) => (degrees * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function proximityScore(distanceKm) {
  if (distanceKm <= 20) return 1;
  if (distanceKm >= 2000) return 0;
  return 1 - (distanceKm - 20) / (2000 - 20);
}

function vectorizeProfile(profile, universe) {
  const values = new Set([...(profile.interests || []), ...(profile.travelStyle || [])]);
  return universe.map((token) => (values.has(token) ? 1 : 0));
}

function hybridMatchScore({ profileA, profileB, tokenUniverse }) {
  const vectorA = vectorizeProfile(profileA, tokenUniverse);
  const vectorB = vectorizeProfile(profileB, tokenUniverse);

  const cosine = cosineSimilarity(vectorA, vectorB);

  const coordsA = profileA.homeLocation?.coordinates || [0, 0];
  const coordsB = profileB.homeLocation?.coordinates || [0, 0];
  const distanceKm = haversineDistanceKm(coordsA, coordsB);
  const proximity = proximityScore(distanceKm);

  const timeOverlap = overlapRatio(profileA.availableDateRanges || [], profileB.availableDateRanges || []);
  const interestOverlap = jaccardSimilarity(profileA.interests || [], profileB.interests || []);

  const score = 0.4 * cosine + 0.2 * proximity + 0.2 * timeOverlap + 0.2 * interestOverlap;

  return {
    score,
    breakdown: {
      cosine,
      proximity,
      timeOverlap,
      interestOverlap,
    },
  };
}

module.exports = {
  cosineSimilarity,
  jaccardSimilarity,
  hybridMatchScore,
};
