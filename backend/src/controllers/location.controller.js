import User from "../models/User.js";
import { AppError } from "../middleware/errorHandler.js";

/**
 * @route  PUT /api/location
 * @desc   Update the authenticated user's current location
 */
export async function updateLocation(req, res, next) {
  try {
    const { latitude, longitude, city, state } = req.body;
    const latNum = Number(latitude);
    const lngNum = Number(longitude);

    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
      throw new AppError("Valid latitude and longitude are required", 400);
    }

    const update = {
      location: {
        type: "Point",
        coordinates: [lngNum, latNum],
      },
    };
    if (city) update.city = city;
    if (state) update.state = state;

    const user = await User.findByIdAndUpdate(req.user.userId, update, {
      returnDocument: "after",
    }).select("-password");

    if (!user) throw new AppError("User not found", 404);

    res.json({ message: "Location updated", location: user.location, city: user.city, state: user.state });
  } catch (error) {
    next(error);
  }
}

/**
 * @route  GET /api/location/providers?lat=&lng=&radius=&role=
 * @desc   Find nearby providers using MongoDB geospatial queries
 */
export async function getNearbyProviders(req, res, next) {
  try {
    const { lat, lng, role } = req.query;
    const requestedRadius = req.query.radius ?? req.query.distance ?? req.query.maxDistance ?? 10;
    const latNum = Number(lat);
    const lngNum = Number(lng);
    const radiusKm = Number(requestedRadius);

    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
      throw new AppError("Valid lat and lng query parameters are required", 400);
    }
    if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
      throw new AppError("Radius must be a positive number", 400);
    }

    const radiusInMeters = radiusKm * 1000; // km to meters

    const filter = {
      role: role || { $in: ["vet", "caretaker"] },
      "location.coordinates": { $ne: [0, 0] },
    };

    const providers = await User.find({
      ...filter,
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lngNum, latNum],
          },
          $maxDistance: radiusInMeters,
        },
      },
    })
      .select("-password -email")
      .limit(50);

    // Calculate distance for each provider
    const results = providers.map((p) => {
      const pObj = p.toObject();
      pObj.distance = calculateDistance(
        latNum,
        lngNum,
        p.location.coordinates[1],
        p.location.coordinates[0]
      );
      return pObj;
    });

    res.json(results);
  } catch (error) {
    // If geospatial query fails (e.g. no index), fall back to regular query
    if (error.code === 2 || error.codeName === "BadValue") {
      try {
        const { role } = req.query;
        const filter = { role: role || { $in: ["vet", "caretaker"] } };
        const providers = await User.find(filter)
          .select("-password -email")
          .sort({ rating: -1 })
          .limit(50);
        return res.json(providers);
      } catch (fallbackErr) {
        return next(fallbackErr);
      }
    }
    next(error);
  }
}

/**
 * Haversine formula to calculate distance between two points in km
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Round to 1 decimal
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}
