import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Report from "../models/Report.js";
import { validateBookingTransition } from "../utils/bookingStatus.js";

const CARETAKER_SERVICES = [
  "Full Grooming",
  "Dog Walking",
  "Home Pet Care",
  "grooming",
  "dog_walking",
  "home_care",
];

function isCaretakerServiceName(name) {
  if (!name) return false;
  const lower = name.toLowerCase();
  return CARETAKER_SERVICES.some(
    (s) => lower.includes(s.toLowerCase()) || lower.includes(s.replace("_", " "))
  );
}

// @route   GET /api/bookings
// @desc    Get bookings for logged in user
export const getMyBookings = async (req, res) => {
  try {
    const userRole = req.user.role;

    let bookings;
    if (userRole === "owner") {
      bookings = await Appointment.find({ owner: req.user.userId })
        .populate("pet", "name breed imageUrl species age weight")
        .populate("provider", "name email role specialization hourlyRate profileImage")
        .sort({ date: 1 });
    } else if (userRole === "caretaker") {
      bookings = await Appointment.find({
        $or: [
          { provider: req.user.userId },
          {
            provider: null,
            providerRole: "caretaker",
            status: "PENDING",
          },
        ],
      })
        .populate("pet", "name breed imageUrl species age weight healthStatus")
        .populate("owner", "name email phone")
        .sort({ date: 1 });
    } else {
      bookings = await Appointment.find({ provider: req.user.userId })
        .populate("pet", "name breed imageUrl species age")
        .populate("owner", "name email phone")
        .sort({ date: 1 });
    }

    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error retrieving bookings" });
  }
};

// @route   GET /api/bookings/availability
// @desc    Get reserved vet time slots for a date
export const getUnavailableSlots = async (req, res) => {
  const { providerId, date } = req.query;
  const appointmentDate = new Date(date);

  if (
    !providerId ||
    !mongoose.Types.ObjectId.isValid(providerId) ||
    !date ||
    Number.isNaN(appointmentDate.getTime())
  ) {
    return res.status(400).json({ message: "Please provide a valid providerId and date" });
  }

  try {
    const slots = await Appointment.find({
      provider: providerId,
      providerRole: "vet",
      date: appointmentDate,
      $or: [
        { slotReserved: true },
        { status: { $in: ["APPROVED", "CONFIRMED"] } },
      ],
    }).distinct("timeSlot");

    res.json({ slots });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error retrieving appointment availability" });
  }
};

// @route   POST /api/bookings
// @desc    Book a new service
export const createBooking = async (req, res) => {
  const {
    petId,
    providerId,
    providerRole,
    serviceName,
    date,
    timeSlot,
    price,
    durationMinutes,
  } = req.body;

  if (!petId || !date || !timeSlot) {
    return res.status(400).json({
      message: "Please provide petId, date, and timeSlot",
    });
  }

  const role =
    providerRole || (isCaretakerServiceName(serviceName) ? "caretaker" : "vet");
  const isOpenCaretakerRequest = role === "caretaker" && !providerId;
  const appointmentDate = new Date(date);

  if (Number.isNaN(appointmentDate.getTime())) {
    return res.status(400).json({ message: "Please provide a valid appointment date" });
  }

  if (role === "vet" && !providerId) {
    return res.status(400).json({
      message: "Please select a veterinarian for this service",
    });
  }

  try {
    if (role === "vet") {
      const slotIsReserved = await Appointment.exists({
        provider: providerId,
        providerRole: "vet",
        date: appointmentDate,
        timeSlot,
        $or: [
          { slotReserved: true },
          { status: { $in: ["APPROVED", "CONFIRMED"] } },
        ],
      });

      if (slotIsReserved) {
        return res.status(409).json({ message: "This appointment time is no longer available" });
      }
    }

    const newAppointment = new Appointment({
      owner: req.user.userId,
      pet: petId,
      provider: providerId || null,
      providerRole: role,
      serviceName: serviceName || "General Service",
      date: appointmentDate,
      timeSlot,
      durationMinutes: durationMinutes || 30,
      status: role === "vet" || isOpenCaretakerRequest ? "PENDING" : "CONFIRMED",
      price: price || 0,
    });

    const savedAppointment = await newAppointment.save();
    const populated = await Appointment.findById(savedAppointment._id)
      .populate("pet", "name breed imageUrl species")
      .populate("provider", "name email role specialization");

    res.status(201).json(populated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error creating booking" });
  }
};

// @route   PUT /api/bookings/:id/accept
// @desc    Caretaker accepts an open service request
export const acceptBooking = async (req, res) => {
  try {
    if (req.user.role !== "caretaker") {
      return res.status(403).json({ message: "Only caretakers can accept requests" });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (appointment.provider) {
      return res.status(400).json({ message: "This request has already been accepted" });
    }

    if (appointment.providerRole !== "caretaker" || appointment.status !== "PENDING") {
      return res.status(400).json({ message: "This booking is not available to accept" });
    }

    appointment.provider = req.user.userId;
    appointment.status = "CONFIRMED";
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate("pet", "name breed imageUrl species age weight healthStatus")
      .populate("owner", "name email phone")
      .populate("provider", "name email role");

    res.json(populated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error accepting booking" });
  }
};

// @route   PUT /api/bookings/:id/status
// @desc    Update booking status through provider approval and owner payment
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Booking not found" });

    const isProvider =
      appointment.provider &&
      appointment.provider.toString() === req.user.userId &&
      appointment.providerRole === req.user.role;
    const isOwner =
      req.user.role === "owner" &&
      appointment.owner.toString() === req.user.userId;

    const transitionError = validateBookingTransition({
      requestedStatus: status,
      currentStatus: appointment.status,
      isProvider,
      isOwner,
      providerRole: appointment.providerRole,
    });
    if (transitionError) {
      return res.status(transitionError.statusCode).json({ message: transitionError.message });
    }

    if (status === "APPROVED") {
      const slotIsReserved = await Appointment.exists({
        _id: { $ne: appointment._id },
        provider: appointment.provider,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
        $or: [
          { slotReserved: true },
          { status: { $in: ["APPROVED", "CONFIRMED"] } },
        ],
      });

      if (slotIsReserved) {
        return res.status(409).json({ message: "Another appointment has already reserved this time" });
      }

      appointment.slotReserved = true;
    }

    if (status === "CANCELLED") {
      appointment.slotReserved = false;
    }

    appointment.status = status;
    await appointment.save();

    res.json(appointment);
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(409).json({ message: "Another appointment has already reserved this time" });
    }
    res.status(500).json({ message: "Server error updating booking" });
  }
};

// @route   GET /api/bookings/:id/pet-profile
// @desc    Pet details (+ reports for vets only) for a booking
export const getBookingPetProfile = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate(
        "pet",
        "name species breed age weight height dietaryPreferences healthStatus vaccinationStatus imageUrl notes createdAt updatedAt"
      )
      .populate("owner", "name email phone");

    if (!appointment) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const isProvider =
      appointment.provider &&
      appointment.provider.toString() === req.user.userId;
    const isOwner = appointment.owner.toString() === req.user.userId;
    const isOpenCaretakerRequest =
      !appointment.provider &&
      appointment.providerRole === "caretaker" &&
      appointment.status === "PENDING";
    const isCaretakerViewer = req.user.role === "caretaker";
    const canView =
      isOwner ||
      isProvider ||
      (isCaretakerViewer && isOpenCaretakerRequest) ||
      (isCaretakerViewer && isProvider);

    if (!canView) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const petId = appointment.pet?._id || appointment.pet;
    const includeReports = req.user.role === "vet";
    const reports =
      includeReports && petId
        ? await Report.find({ pet: petId }).sort({ createdAt: -1 })
        : [];

    res.json({
      booking: {
        _id: appointment._id,
        serviceName: appointment.serviceName,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
        status: appointment.status,
        price: appointment.price,
        durationMinutes: appointment.durationMinutes,
        isOpenRequest: isOpenCaretakerRequest,
      },
      pet: appointment.pet,
      owner: appointment.owner,
      reports,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error retrieving pet profile" });
  }
};
