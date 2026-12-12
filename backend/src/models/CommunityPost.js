import mongoose from "mongoose";

const communityPostSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String, // For forum type posts
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["GENERAL", "MEDICAL", "GROOMING", "PLAYDATE"],
      default: "GENERAL",
    },
    upvotes: {
      type: Number,
      default: 0,
    },
    replies: [
      {
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        content: String,
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("CommunityPost", communityPostSchema);
