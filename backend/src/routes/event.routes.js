import express from "express";
import {
  getEvents,
  createEvent,
  getEventById,
  registerForEvent,
  getEventRegistrations,
  exportEventRegistrations,
} from "../controllers/event.controller.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/", authMiddleware, getEvents);
router.post("/", authMiddleware, createEvent);
router.get("/:id", authMiddleware, getEventById);
router.post("/:id/register", authMiddleware, registerForEvent);
router.get("/:id/registrations", authMiddleware, getEventRegistrations);
router.get("/:id/registrations/export", authMiddleware, exportEventRegistrations);

export default router;
