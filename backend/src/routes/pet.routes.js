import express from "express";
import { getMyPets, addPet, updatePet, deletePet } from "../controllers/pet.controller.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/", authMiddleware, getMyPets);
router.post("/", authMiddleware, addPet);
router.put("/:id", authMiddleware, updatePet);
router.delete("/:id", authMiddleware, deletePet);

export default router;
