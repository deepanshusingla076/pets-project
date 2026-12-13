import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    providerRole: {
      type: String,
      enum: ["vet", "caretaker"],
      required: true,
    },
    serviceName: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
    },
    durationMinutes: {
      type: Number,
      default: 30,
    },
    slotReserved: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED"],
      default: "PENDING",
    },
    price: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

appointmentSchema.index(
  { provider: 1, date: 1, timeSlot: 1 },
  { unique: true, partialFilterExpression: { slotReserved: true } }
);

export default mongoose.model("Appointment", appointmentSchema);
