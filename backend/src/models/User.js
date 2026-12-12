import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["owner", "vet", "caretaker"],
      default: "owner",
    },
    // Common profile fields
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    bio: { type: String, default: "" },
    profileImage: { type: String, default: "" },

    // Location (GeoJSON)
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
    },
    city: { type: String, default: "" },
    state: { type: String, default: "" },

    // Vet / Caretaker specific
    specialization: { type: String, default: "" }, // e.g. "Small Animals", "Surgery"
    yearsExperience: { type: Number, default: 0 },
    hourlyRate: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    services: [{ type: String }], // e.g. ["Dog Training", "Medical Aid"]
    isAvailable: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

// Geospatial index for location-based queries
userSchema.index({ location: "2dsphere" });

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
