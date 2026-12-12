import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET;

const generateToken = (id, role) => {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign({ id, role }, JWT_SECRET, {
    expiresIn: "30d",
  });
};

function buildUserResponse(user, includeToken = false) {
  const data = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    bio: user.bio,
    specialization: user.specialization,
    yearsExperience: user.yearsExperience,
    hourlyRate: user.hourlyRate,
    profileImage: user.profileImage,
    location: user.location,
    city: user.city,
    state: user.state,
    createdAt: user.createdAt,
  };
  if (includeToken) {
    data.token = generateToken(user._id, user.role);
  }
  return data;
}

function parseGeoPoint(latitude, longitude) {
  if (latitude === undefined || longitude === undefined || latitude === null || longitude === null) {
    return null;
  }
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { type: "Point", coordinates: [lng, lat] };
}

export async function registerUser(req, res) {
  try {
    const raw = req.body || {};
    const name = typeof raw.name === "string" ? raw.name.trim() : "";
    const email = typeof raw.email === "string" ? raw.email.trim().toLowerCase() : "";
    const password = raw.password;
    const {
      role, phone,
      specialization, yearsExperience, hourlyRate, services, bio,
      latitude, longitude, city, state,
    } = raw;

    if (!name || !email || password === undefined || password === null || password === "") {
      return res.status(400).json({ error: "Please provide all required fields" });
    }
    if (typeof password === "string" && password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    const userData = {
      name,
      email,
      password,
      role: role || "owner",
      phone: typeof phone === "string" ? phone.trim() : (phone || ""),
      bio: bio || "",
      specialization: specialization || "",
      yearsExperience: yearsExperience || 0,
      hourlyRate: hourlyRate || 0,
      services: Array.isArray(services) ? services : [],
      city: typeof city === "string" ? city.trim() : (city || ""),
      state: typeof state === "string" ? state.trim() : (state || ""),
    };

    const geo = parseGeoPoint(latitude, longitude);
    if (geo) {
      userData.location = geo;
    }

    const user = await User.create(userData);

    if (user) {
      return res.status(201).json(buildUserResponse(user, true));
    } else {
      return res.status(400).json({ error: "Invalid user data" });
    }
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: "User already exists with this email" });
    }
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    return res.status(500).json({ error: "Server error", details: error.message });
  }
}

export async function loginUser(req, res) {
  try {
    const raw = req.body || {};
    const email = typeof raw.email === "string" ? raw.email.trim().toLowerCase() : "";
    const password = raw.password;
    const { latitude, longitude } = raw;

    if (!email || password === undefined || password === null || password === "") {
      return res.status(400).json({ error: "Please provide email and password" });
    }

    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      const geo = parseGeoPoint(latitude, longitude);
      if (geo) {
        user.location = geo;
        await user.save();
      }

      return res.json(buildUserResponse(user, true));
    } else {
      return res.status(401).json({ error: "Invalid email or password" });
    }
  } catch (error) {
    return res.status(500).json({ error: "Server error", details: error.message });
  }
}

export async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    return res.status(500).json({ error: "Server error", details: error.message });
  }
}

export async function updateMe(req, res) {
  try {
    const allowed = [
      "name", "phone", "address", "bio", "specialization",
      "yearsExperience", "hourlyRate", "services", "profileImage",
      "isAvailable", "city", "state",
    ];
    const updates = {};
    allowed.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // Handle location update
    if (req.body.latitude && req.body.longitude) {
      updates.location = {
        type: "Point",
        coordinates: [Number(req.body.longitude), Number(req.body.latitude)],
      };
    }

    const user = await User.findByIdAndUpdate(req.user.userId, updates, { returnDocument: "after" }).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });

    return res.json(buildUserResponse(user));
  } catch (error) {
    return res.status(500).json({ error: "Server error", details: error.message });
  }
}
