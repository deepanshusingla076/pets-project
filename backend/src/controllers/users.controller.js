import User from "../models/User.js";

/**
 * @route  GET /api/users?role=vet|caretaker&lat=&lng=&maxDistance=
 * @desc   Get all users by role, optionally sorted by distance
 */
export const getUsersByRole = async (req, res) => {
  try {
    const { role, lat, lng, maxDistance } = req.query;
    const filter = {};
    if (role) filter.role = role;

    let users;

    // If location params provided, use geospatial query
    if (lat && lng) {
      const maxDist = Number(maxDistance) || 50; // default 50km
      const radiusInMeters = maxDist * 1000;

      try {
        users = await User.find({
          ...filter,
          location: {
            $near: {
              $geometry: {
                type: "Point",
                coordinates: [Number(lng), Number(lat)],
              },
              $maxDistance: radiusInMeters,
            },
          },
        })
          .select("-password -email")
          .limit(100);

        // Add distance field to each result
        users = users.map((u) => {
          const obj = u.toObject();
          obj.distance = calculateDistance(
            Number(lat), Number(lng),
            u.location.coordinates[1], u.location.coordinates[0]
          );
          return obj;
        });
      } catch (geoErr) {
        // Fallback if geospatial index not available
        users = await User.find(filter)
          .select("-password -email")
          .sort({ rating: -1, createdAt: -1 })
          .limit(100);
      }
    } else {
      users = await User.find(filter)
        .select("-password -email")
        .sort({ rating: -1, createdAt: -1 })
        .limit(100);
    }

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching users" });
  }
};

/**
 * @route  GET /api/users/:id
 * @desc   Get a single user's public profile
 */
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password -email");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}
