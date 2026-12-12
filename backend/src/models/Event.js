import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    venue: { type: String, default: "" },
    city: { type: String, default: "" },
    date: { type: Date, required: true },
    time: { type: String, default: "" },
    category: {
      type: String,
      enum: ["PLAYDATE", "TRAINING", "ADOPTION", "WELLNESS", "COMMUNITY", "OTHER"],
      default: "COMMUNITY",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
