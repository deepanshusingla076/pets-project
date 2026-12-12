import express from "express";
import { getUsersByRole, getUserById } from "../controllers/users.controller.js";

const router = express.Router();

router.get("/", getUsersByRole);
router.get("/:id", getUserById);

export default router;
