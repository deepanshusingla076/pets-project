export const REAL_EMERGENCY_CONTACTS = [
  {
    name: "ASPCA Animal Poison Control Center",
    phone: "(888) 426-4435",
    available: "24/7",
    description: "Toxicology experts for pet poisoning emergencies",
    type: "poison_control",
  },
  {
    name: "Pet Poison Helpline",
    phone: "(855) 764-7661",
    available: "24/7",
    description: "Expert guidance for pet toxin exposure",
    type: "poison_control",
  },
  {
    name: "Local Emergency Services",
    phone: "112",
    available: "24/7",
    description: "India national emergency services",
    type: "emergency_services",
  },
  {
    name: "Animal Emergency Helpline (India)",
    phone: "1962",
    available: "24/7",
    description: "Animal cruelty & emergency helpline",
    type: "animal_helpline",
  },
];

export function extractGeminiJson(text) {
  if (!text) return { places: [], doctors: [] };

  const fencedMatch =
    text.match(/```json\s*([\s\S]*?)```/i) || text.match(/```([\s\S]*?)```/i);
  const raw = fencedMatch ? fencedMatch[1] : text;

  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1));
      } catch {
        return { places: [], doctors: [] };
      }
    }
    return { places: [], doctors: [] };
  }
}

export function normalizePlace(item, index, baseLat, baseLng) {
  const lat = Number(item?.lat);
  const lng = Number(item?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const distance = calculateDistance(baseLat, baseLng, lat, lng);
  return {
    id: `ai_place_${index}_${(item?.name || "place").replace(/\s+/g, "_").toLowerCase()}`,
    name: String(item?.name || "Pet Care Center"),
    type: item?.type === "hospital" ? "hospital" : "clinic",
    address: String(item?.address || "Address not available"),
    lat,
    lng,
    phone: String(item?.phone || ""),
    openingHours: String(item?.openingHours || ""),
    emergency: Boolean(item?.emergency),
    source: "gemini",
    distance,
    distanceText: distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`,
  };
}

export function normalizeDoctor(item, index, baseLat, baseLng) {
  const lat = Number(item?.lat);
  const lng = Number(item?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const distance = calculateDistance(baseLat, baseLng, lat, lng);
  return {
    id: `ai_doctor_${index}_${(item?.name || "doctor").replace(/\s+/g, "_").toLowerCase()}`,
    name: String(item?.name || "Veterinarian"),
    specialization: String(item?.specialization || "Pet Care"),
    clinicName: String(item?.clinicName || "Pet Clinic"),
    address: String(item?.address || "Address not available"),
    lat,
    lng,
    phone: String(item?.phone || ""),
    source: "gemini",
    distance,
    distanceText: distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`,
  };
}

export function dedupeByNameAndCoords(items) {
  const map = new Map();
  for (const item of items) {
    const key = `${String(item.name || "").toLowerCase().trim()}|${Math.round(Number(item.lat || 0) * 1000)}|${Math.round(Number(item.lng || 0) * 1000)}`;
    if (!map.has(key)) map.set(key, item);
  }
  return Array.from(map.values()).sort((a, b) => (a.distance || 0) - (b.distance || 0));
}

export function calculateDistance(lat1, lon1, lat2, lon2) {
  const earthRadiusKm = 6371;
  const deltaLat = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLng = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(deltaLng / 2) ** 2;
  return Math.round(2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}
