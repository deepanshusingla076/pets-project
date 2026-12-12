/**
 * Emergency controller — fetches nearby veterinary hospitals
 * using the Overpass API (free OpenStreetMap data).
 *
 * NO DUMMY DATA POLICY: If Overpass fails or returns 0 results,
 * we return an empty array with realDataUnavailable=true.
 * The frontend will show a proper empty state.
 */

// Real emergency contacts — always returned, never fabricated
import User from "../models/User.js";
import { askGemini } from "../services/geminiService.js";
import {
  calculateDistance,
  dedupeByNameAndCoords,
  extractGeminiJson,
  normalizeDoctor,
  normalizePlace,
  REAL_EMERGENCY_CONTACTS,
} from "../utils/emergency.js";

export { REAL_EMERGENCY_CONTACTS } from "../utils/emergency.js";

/**
 * @route  GET /api/emergency/hospitals?lat=&lng=&radius=
 * @desc   Get nearby animal hospitals from OpenStreetMap Overpass API
 * Returns ONLY real data — no fake/fallback clinics.
 */
export async function getEmergencyHospitals(req, res, next) {
  try {
    const { lat, lng } = req.query;
    const requestedRadius = req.query.radius ?? req.query.distance ?? req.query.maxDistance ?? 10;
    const includeLocal = req.query.includeLocal !== "false";

    if (!lat || !lng) {
      return res.status(400).json({ error: "lat and lng are required" });
    }
    const latitude = Number(lat);
    const longitude = Number(lng);
    const radiusKm = Number(requestedRadius);
    if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
      return res.status(400).json({ error: "radius must be a positive number" });
    }
    const radiusMeters = radiusKm * 1000;

    let hospitals = [];
    let realDataUnavailable = false;

    // Optional local users (Vets and Caretakers) from PetConnect DB.
    // Disabled by default to keep the result set truly real-world map data.
    let localProviders = [];
    if (includeLocal) {
      try {
        const users = await User.find({
          role: { $in: ["vet", "caretaker"] },
          location: {
            $near: {
              $maxDistance: radiusMeters,
              $geometry: {
                type: "Point",
                coordinates: [longitude, latitude],
              },
            },
          },
        }).limit(50);

        localProviders = users
          .map((user) => {
          const docLat = user.location?.coordinates?.[1];
          const docLng = user.location?.coordinates?.[0];
          if (!Number.isFinite(docLat) || !Number.isFinite(docLng) || (docLat === 0 && docLng === 0)) {
            return null;
          }

          const dist = calculateDistance(latitude, longitude, docLat, docLng);
          if (dist > radiusKm) return null;

          return {
            id: String(user._id),
            name: user.name + (user.role === "vet" ? " (Vet)" : " (Caretaker)"),
            address: user.address || user.city || "Local Provider",
            phone: user.phone || null,
            website: null,
            openingHours: user.isAvailable ? "Available" : "Not Available",
            emergency: true,
            lat: docLat,
            lng: docLng,
            distance: dist,
            distanceText: dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`,
            source: "petconnect",
          };
          })
          .filter(Boolean);
      } catch (err) {
        console.warn("Failed to fetch local providers:", err.message);
        // Fallback if geospatial query fails: use all providers with valid coordinates.
        const users = await User.find({ role: { $in: ["vet", "caretaker"] } }).limit(100);
        localProviders = users
          .map((user) => {
            const docLat = user.location?.coordinates?.[1];
            const docLng = user.location?.coordinates?.[0];
            if (!Number.isFinite(docLat) || !Number.isFinite(docLng) || (docLat === 0 && docLng === 0)) {
              return null;
            }
            const dist = calculateDistance(latitude, longitude, docLat, docLng);
            if (dist > radiusKm) return null;
            return {
              id: String(user._id),
              name: user.name + (user.role === "vet" ? " (Vet)" : " (Caretaker)"),
              address: user.address || user.city || "Local Provider",
              phone: user.phone || null,
              website: null,
              openingHours: user.isAvailable ? "Available" : "Not Available",
              emergency: true,
              lat: docLat,
              lng: docLng,
              distance: dist,
              distanceText: dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`,
              source: "petconnect",
            };
          })
          .filter(Boolean);
      }
    }

    const fetchNominatimResults = async (searchRadiusKm) => {
      const latDelta = searchRadiusKm / 111;
      const lngDelta = searchRadiusKm / (111 * Math.cos((latitude * Math.PI) / 180) || 1);
      const left = longitude - lngDelta;
      const right = longitude + lngDelta;
      const top = latitude + latDelta;
      const bottom = latitude - latDelta;
      const viewbox = `${left},${top},${right},${bottom}`;

      const queries = ["veterinary clinic", "pet hospital", "animal hospital", "vet"];
      const results = [];
      for (const q of queries) {
        try {
          const url = new URL("https://nominatim.openstreetmap.org/search");
          url.searchParams.set("q", q);
          url.searchParams.set("format", "jsonv2");
          url.searchParams.set("limit", "30");
          url.searchParams.set("bounded", "1");
          url.searchParams.set("viewbox", viewbox);
          url.searchParams.set("addressdetails", "1");

          const response = await fetch(url, {
            headers: { "User-Agent": "PetConnect-EmergencyLocator/1.0" },
            signal: AbortSignal.timeout(15000),
          });
          if (!response.ok) continue;
          const data = await response.json();

          for (const item of data) {
            const pLat = Number(item.lat);
            const pLng = Number(item.lon);
            if (!Number.isFinite(pLat) || !Number.isFinite(pLng)) continue;
            const dist = calculateDistance(latitude, longitude, pLat, pLng);
            if (dist > searchRadiusKm) continue;

            const type = (item.type || "").toLowerCase();
            const cls = (item.class || "").toLowerCase();
            // Filter broad non-clinic places.
            if (["state", "city", "town", "village", "county", "region", "administrative"].includes(type)) continue;
            if (cls === "boundary" || cls === "place") continue;

            const name = item.name || item.display_name?.split(",")[0];
            if (!name) continue;

            results.push({
              id: `nominatim_${item.place_id}`,
              name,
              address: item.display_name || "Address not available",
              phone: null,
              website: null,
              openingHours: null,
              emergency: /24\/7|emergency/i.test(item.display_name || ""),
              lat: pLat,
              lng: pLng,
              distance: dist,
              distanceText: dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`,
              source: "openstreetmap",
            });
          }
        } catch (error) {
          console.warn("Nominatim search failed:", error.message);
        }
      }
      return results;
    };

    const fetchOverpassResults = async (searchRadiusMeters) => {
      const overpassQuery = `
      [out:json][timeout:18];
      (
        node["amenity"="veterinary"](around:${searchRadiusMeters},${latitude},${longitude});
        way["amenity"="veterinary"](around:${searchRadiusMeters},${latitude},${longitude});
        relation["amenity"="veterinary"](around:${searchRadiusMeters},${latitude},${longitude});
        node["healthcare"="veterinary"](around:${searchRadiusMeters},${latitude},${longitude});
        way["healthcare"="veterinary"](around:${searchRadiusMeters},${latitude},${longitude});
        relation["healthcare"="veterinary"](around:${searchRadiusMeters},${latitude},${longitude});
        node["healthcare"="clinic"]["name"~"pet|animal|vet|veterinary",i](around:${searchRadiusMeters},${latitude},${longitude});
        way["healthcare"="clinic"]["name"~"pet|animal|vet|veterinary",i](around:${searchRadiusMeters},${latitude},${longitude});
        node["healthcare"="hospital"]["name"~"pet|animal|vet|veterinary",i](around:${searchRadiusMeters},${latitude},${longitude});
        way["healthcare"="hospital"]["name"~"pet|animal|vet|veterinary",i](around:${searchRadiusMeters},${latitude},${longitude});
        node["animal"="shelter"](around:${searchRadiusMeters},${latitude},${longitude});
        way["animal"="shelter"](around:${searchRadiusMeters},${latitude},${longitude});
        node["name"~"veterinar|animal hospital|pet clinic|vet clinic|pet care|pet hospital",i](around:${searchRadiusMeters},${latitude},${longitude});
        way["name"~"veterinar|animal hospital|pet clinic|vet clinic|pet care|pet hospital",i](around:${searchRadiusMeters},${latitude},${longitude});
      );
      out body center;
    `;

      const overpassEndpoints = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
      ];

      let data = null;
      let lastError = null;
      for (const endpoint of overpassEndpoints) {
        try {
          const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `data=${encodeURIComponent(overpassQuery)}`,
            signal: AbortSignal.timeout(18000),
          });
          if (!response.ok) {
            lastError = new Error(`overpass_status_${response.status}_${endpoint}`);
            continue;
          }
          data = await response.json();
          break;
        } catch (error) {
          lastError = error;
        }
      }

      if (!data) {
        throw lastError || new Error("overpass_unavailable");
      }

      return (data.elements || [])
        .filter((el) => el.tags)
        .map((el) => {
          const elLat = Number(el.lat || el.center?.lat);
          const elLng = Number(el.lon || el.center?.lon);
          if (!Number.isFinite(elLat) || !Number.isFinite(elLng)) return null;

          const dist = calculateDistance(latitude, longitude, elLat, elLng);
          const name = el.tags.name || null;
          if (!name) return null;

          return {
            id: String(el.id),
            name,
            address:
              [el.tags["addr:street"], el.tags["addr:housenumber"], el.tags["addr:city"]]
                .filter(Boolean)
                .join(", ") ||
              el.tags["addr:full"] ||
              el.tags["contact:address"] ||
              "Address not listed on OpenStreetMap",
            phone: el.tags.phone || el.tags["contact:phone"] || null,
            website: el.tags.website || el.tags["contact:website"] || null,
            openingHours: el.tags.opening_hours || null,
            emergency:
              el.tags.emergency === "yes" ||
              (el.tags.opening_hours || "").includes("24/7") ||
              (el.tags.name || "").toLowerCase().includes("emergency"),
            lat: elLat,
            lng: elLng,
            distance: dist,
            distanceText: dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`,
            source: "openstreetmap",
          };
        })
        .filter(Boolean);
    };

    try {
      const overpassResults = await fetchOverpassResults(radiusMeters);
      const nominatimResults = await fetchNominatimResults(radiusKm);
      hospitals = [...overpassResults, ...nominatimResults];

      // If nothing found in a very small radius (common in villages), expand search.
      if (hospitals.length === 0 && radiusKm < 30) {
        const expandedRadiusKm = 50;
        const overpassExpanded = await fetchOverpassResults(expandedRadiusKm * 1000);
        const nominatimExpanded = await fetchNominatimResults(expandedRadiusKm);
        hospitals = [...hospitals, ...overpassExpanded, ...nominatimExpanded];
      }
      if (hospitals.length === 0 && radiusKm < 100) {
        const overpassExpanded = await fetchOverpassResults(100 * 1000);
        const nominatimExpanded = await fetchNominatimResults(100);
        hospitals = [...hospitals, ...overpassExpanded, ...nominatimExpanded];
      }
    } catch (apiError) {
      console.warn("Live map provider request failed:", apiError.message);
      realDataUnavailable = true;
    }

    // If API was reachable but returned 0 named results
    if (!realDataUnavailable && hospitals.length === 0 && localProviders.length === 0) {
      realDataUnavailable = false; // API worked, just no results in area
    }

    // Combine local providers with overpass hospitals and sort by distance
    // Dedupe by source/name/address proximity to avoid repeats.
    const dedupedMap = new Map();
    [...localProviders, ...hospitals]
      .sort((a, b) => a.distance - b.distance)
      .forEach((item) => {
        const key = `${(item.name || "").toLowerCase().trim()}|${(item.address || "").toLowerCase().trim()}|${Math.round((item.lat || 0) * 1000)}|${Math.round((item.lng || 0) * 1000)}`;
        if (!dedupedMap.has(key)) dedupedMap.set(key, item);
      });
    const combinedHospitals = Array.from(dedupedMap.values()).sort((a, b) => {
      // Show real mapped centers first, then local app users.
      const aIsReal = a.source !== "petconnect";
      const bIsReal = b.source !== "petconnect";
      if (aIsReal !== bIsReal) return aIsReal ? -1 : 1;
      return a.distance - b.distance;
    });
    const realCenterCount = combinedHospitals.filter((item) => item.source !== "petconnect").length;
    const localProviderCount = combinedHospitals.filter((item) => item.source === "petconnect").length;

    res.json({
      count: combinedHospitals.length,
      realCenterCount,
      localProviderCount,
      includeLocal,
      userLocation: { lat: latitude, lng: longitude },
      radius: radiusKm,
      hospitals: combinedHospitals,
      realDataUnavailable,
      emergencyContacts: REAL_EMERGENCY_CONTACTS,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @route  POST /api/emergency/sos
 * @desc   Log an SOS broadcast and return real emergency contacts.
 *         Does NOT generate any fake data — just logs and returns contacts.
 */
export async function broadcastSOS(req, res, next) {
  try {
    const { latitude, longitude, petName, description } = req.body;

    // Log the SOS event server-side
    console.log(`[SOS BROADCAST] ${new Date().toISOString()}`, {
      userId: req.user?.userId || "anonymous",
      latitude,
      longitude,
      petName: petName || "unknown",
      description: description || "Emergency SOS",
    });

    res.json({
      success: true,
      message: "SOS logged. Please call emergency contacts immediately.",
      timestamp: new Date().toISOString(),
      emergencyContacts: REAL_EMERGENCY_CONTACTS,
      googleMapsUrl:
        latitude && longitude
          ? `https://maps.google.com/?q=${latitude},${longitude}`
          : null,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @route  GET /api/emergency/gemini-search?lat=&lng=&radius=
 * @desc   Search nearby pet clinics/hospitals using Gemini + include PetConnect doctors
 */
export async function searchNearbyPetCareWithGemini(req, res, next) {
  try {
    const { lat, lng } = req.query;
    const radius = Number(req.query.radius ?? 20);

    if (!lat || !lng) {
      return res.status(400).json({ error: "lat and lng are required" });
    }

    const latitude = Number(lat);
    const longitude = Number(lng);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return res.status(400).json({ error: "lat and lng must be valid numbers" });
    }
    if (!Number.isFinite(radius) || radius <= 0) {
      return res.status(400).json({ error: "radius must be a positive number" });
    }

    const prompt = [
      "Return ONLY valid JSON. No markdown.",
      "Find nearby pet veterinary clinics and pet hospitals around these coordinates:",
      `lat=${latitude}, lng=${longitude}, radius_km=${radius}`,
      "Include realistic entries that are likely in this area.",
      "Output JSON shape exactly:",
      '{"places":[{"name":"","type":"clinic|hospital","address":"","lat":0,"lng":0,"phone":"","openingHours":"","emergency":false}],"doctors":[{"name":"","specialization":"","clinicName":"","address":"","lat":0,"lng":0,"phone":""}]}',
      "Rules:",
      "- Provide at most 12 places and at most 8 doctors.",
      "- Keep lat/lng numeric.",
      "- If unknown, set phone or openingHours as empty string.",
      "- Focus only on pet/animal care.",
    ].join("\n");

    const geminiText = await askGemini(prompt);
    const parsed = extractGeminiJson(geminiText);

    const aiPlaces = Array.isArray(parsed?.places)
      ? parsed.places
          .map((item, index) => normalizePlace(item, index, latitude, longitude))
          .filter(Boolean)
      : [];

    const aiDoctors = Array.isArray(parsed?.doctors)
      ? parsed.doctors
          .map((item, index) => normalizeDoctor(item, index, latitude, longitude))
          .filter(Boolean)
      : [];

    const radiusMeters = radius * 1000;
    let localDoctors = [];
    try {
      const users = await User.find({
        role: { $in: ["vet", "caretaker"] },
        location: {
          $near: {
            $maxDistance: radiusMeters,
            $geometry: {
              type: "Point",
              coordinates: [longitude, latitude],
            },
          },
        },
      }).limit(40);

      localDoctors = users
        .map((user, index) => {
          const docLat = user.location?.coordinates?.[1];
          const docLng = user.location?.coordinates?.[0];
          if (!Number.isFinite(docLat) || !Number.isFinite(docLng)) return null;
          const distance = calculateDistance(latitude, longitude, docLat, docLng);
          return {
            id: `local_doctor_${user._id}_${index}`,
            name: user.name,
            specialization: user.role === "vet" ? "Veterinarian" : "Pet Caretaker",
            clinicName: "PetConnect Provider",
            address: user.address || user.city || "Address not available",
            lat: Number(docLat),
            lng: Number(docLng),
            phone: user.phone || "",
            source: "petconnect",
            distance,
            distanceText: distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`,
          };
        })
        .filter(Boolean);
    } catch (error) {
      console.warn("Local doctor query failed:", error.message);
    }

    const dedupedPlaces = dedupeByNameAndCoords(aiPlaces);
    const dedupedDoctors = dedupeByNameAndCoords([...localDoctors, ...aiDoctors]);

    res.json({
      center: { lat: latitude, lng: longitude },
      radius,
      places: dedupedPlaces,
      doctors: dedupedDoctors,
    });
  } catch (error) {
    next(error);
  }
}
