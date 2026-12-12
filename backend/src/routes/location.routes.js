import express from "express";
import { updateLocation, getNearbyProviders } from "../controllers/location.controller.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Update user's current location
router.put("/", authMiddleware, updateLocation);

// Get nearby providers (vets/caretakers) — public endpoint
router.get("/providers", getNearbyProviders);

export default router;
