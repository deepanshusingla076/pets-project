import express from "express";
import {
  getMyBookings,
  getUnavailableSlots,
  createBooking,
  updateBookingStatus,
  getBookingPetProfile,
  acceptBooking,
} from "../controllers/booking.controller.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/", authMiddleware, getMyBookings);
router.get("/availability", authMiddleware, getUnavailableSlots);
router.get("/:id/pet-profile", authMiddleware, getBookingPetProfile);
router.post("/", authMiddleware, createBooking);
router.put("/:id/accept", authMiddleware, acceptBooking);
router.put("/:id/status", authMiddleware, updateBookingStatus);

export default router;
