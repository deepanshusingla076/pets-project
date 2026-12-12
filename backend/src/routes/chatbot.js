import { Router } from "express";
import { askGemini } from "../services/geminiService.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { message } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "message is required" });
    }

    const reply = await askGemini(message.trim());
    return res.json({ reply });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to get chatbot response",
      details: error.message,
    });
  }
});

export default router;
