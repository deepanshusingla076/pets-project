import express from "express";
import { getEmergencyHospitals, broadcastSOS, searchNearbyPetCareWithGemini } from "../controllers/emergency.controller.js";

const router = express.Router();

// Get nearby emergency vet hospitals (real OpenStreetMap data only)
router.get("/hospitals", getEmergencyHospitals);

// Gemini nearby pet clinic/hospital + doctor search
router.get("/gemini-search", searchNearbyPetCareWithGemini);

// Broadcast SOS — logs event + returns real emergency contacts (no auth required)
router.post("/sos", broadcastSOS);

export default router;
