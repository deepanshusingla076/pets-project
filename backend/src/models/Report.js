import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["vaccination", "surgery", "prescription", "lab_result", "checkup", "other"],
      default: "other",
    },
    description: {
      type: String,
      default: "",
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    mimeType: {
      type: String,
      default: "",
    },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

// Index for fast lookups by pet
reportSchema.index({ pet: 1, createdAt: -1 });

export default mongoose.model("Report", reportSchema);
