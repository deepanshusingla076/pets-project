import express from "express";
import { uploadReport, getReports, downloadReport, deleteReport } from "../controllers/report.controller.js";
import { authMiddleware } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

// ⚠️ IMPORTANT: Specific routes MUST come before parameterized routes.
// "GET /file/:reportId" must be declared before "GET /:petId" or Express
// will match the literal string "file" as a petId param.

// Download a specific report file (specific — must be first)
router.get("/file/:reportId", authMiddleware, downloadReport);

// Delete a report (specific — must be before /:petId)
router.delete("/:reportId", authMiddleware, deleteReport);

// Get all reports for a pet (moving GET before POST helps prevent route masking in some Express edge cases, but :petId is :petId)
router.get("/:petId", authMiddleware, getReports);

// Upload a report for a pet
router.post("/:petId", authMiddleware, upload.single("file"), uploadReport);

export default router;
