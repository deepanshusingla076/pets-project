import express from "express";
import { getMyPets, addPet, updatePet, deletePet, uploadPetPhoto } from "../controllers/pet.controller.js";
import { authMiddleware } from "../middleware/auth.js";
import { uploadPetPhotoMiddleware, handleSingleUpload } from "../middleware/upload.js";

const router = express.Router();

router.get("/", authMiddleware, getMyPets);
router.post("/upload-photo", authMiddleware, handleSingleUpload(uploadPetPhotoMiddleware.single("photo")), uploadPetPhoto);
router.post("/", authMiddleware, addPet);
router.put("/:id", authMiddleware, updatePet);
router.delete("/:id", authMiddleware, deletePet);

export default router;
