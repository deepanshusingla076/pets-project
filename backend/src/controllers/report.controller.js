import Report from "../models/Report.js";
import Pet from "../models/Pet.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { AppError } from "../middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "..", "..", "uploads");

/**
 * @route  POST /api/reports/:petId
 * @desc   Upload a report/document for a pet
 */
export async function uploadReport(req, res, next) {
  try {
    const { petId } = req.params;
    const { title, type, description, tags } = req.body;

    if (!req.file) {
      throw new AppError("No file uploaded", 400);
    }

    // Verify pet belongs to user
    const pet = await Pet.findOne({ _id: petId, owner: req.user.userId });
    if (!pet) {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      throw new AppError("Pet not found or not owned by you", 404);
    }

    const report = await Report.create({
      pet: petId,
      owner: req.user.userId,
      title: title || req.file.originalname,
      type: type || "other",
      description: description || "",
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      tags: tags ? (typeof tags === "string" ? JSON.parse(tags) : tags) : [],
    });

    res.status(201).json(report);
  } catch (error) {
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
}

/**
 * @route  GET /api/reports/:petId
 * @desc   Get all reports for a pet
 */
export async function getReports(req, res, next) {
  try {
    const { petId } = req.params;
    const { type, tag } = req.query;

    const filter = { pet: petId, owner: req.user.userId };
    if (type) filter.type = type;
    if (tag) filter.tags = { $in: [tag] };

    const reports = await Report.find(filter)
      .sort({ createdAt: -1 })
      .populate("pet", "name species");

    res.json(reports);
  } catch (error) {
    next(error);
  }
}

/**
 * @route  GET /api/reports/file/:reportId
 * @desc   Download a report file
 */
export async function downloadReport(req, res, next) {
  try {
    const report = await Report.findById(req.params.reportId);
    if (!report) throw new AppError("Report not found", 404);

    // Only owner can download
    if (report.owner.toString() !== req.user.userId) {
      throw new AppError("Not authorized", 403);
    }

    const filePath = path.join(uploadsDir, path.basename(report.fileUrl));
    if (!fs.existsSync(filePath)) {
      throw new AppError("File not found on disk", 404);
    }

    res.download(filePath, report.fileName);
  } catch (error) {
    next(error);
  }
}

/**
 * @route  DELETE /api/reports/:reportId
 * @desc   Delete a report and its file
 */
export async function deleteReport(req, res, next) {
  try {
    const report = await Report.findById(req.params.reportId);
    if (!report) throw new AppError("Report not found", 404);

    if (report.owner.toString() !== req.user.userId) {
      throw new AppError("Not authorized", 403);
    }

    // Delete file from disk
    const filePath = path.join(uploadsDir, path.basename(report.fileUrl));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Report.findByIdAndDelete(req.params.reportId);

    res.json({ message: "Report deleted" });
  } catch (error) {
    next(error);
  }
}
