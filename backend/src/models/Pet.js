import mongoose from "mongoose";

const petSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    species: {
      type: String,
      required: true, // e.g., Dog, Cat, Bird
    },
    breed: {
      type: String,
      default: "Unknown",
    },
    age: {
      type: Number,
      default: 0,
    },
    weight: {
      type: Number,
    },
    height: {
      type: Number,
    },
    dietaryPreferences: {
      type: String,
      default: "Standard diet",
    },
    healthStatus: {
      type: String,
      enum: ["HEALTHY", "NEEDS CHECKUP", "SICK", "RESTING"],
      default: "HEALTHY",
    },
    vaccinationStatus: {
      type: String,
      enum: ["VACCINATED", "PENDING", "OVERDUE"],
      default: "PENDING",
    },
    imageUrl: {
      type: String,
      default: "/image.png",
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Pet", petSchema);
