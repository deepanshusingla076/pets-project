import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    authorName: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    channel: {
      type: String,
      enum: ["general", "medical", "grooming", "playdate"],
      default: "general",
    },
  },
  { timestamps: true }
);

// Index for channel-based queries sorted by time
chatMessageSchema.index({ channel: 1, createdAt: 1 });

export default mongoose.model("ChatMessage", chatMessageSchema);
