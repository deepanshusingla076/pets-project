import mongoose from "mongoose";

const eventRegistrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "" },
    petName: { type: String, required: true, trim: true },
    petBreed: { type: String, default: "" },
    petAge: { type: String, default: "" },
    remarks: { type: String, default: "" },
  },
  { timestamps: true }
);

eventRegistrationSchema.index({ event: 1, user: 1 });

export default mongoose.model("EventRegistration", eventRegistrationSchema);
