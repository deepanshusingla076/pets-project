import { Router } from "express";
import { askGemini } from "../services/geminiService.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { message } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "message is required" });
    }

    const reply = await askGemini(message.trim());
    return res.json({ reply });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Gemini error";
    console.error("Chatbot request failed:", message);
    return res.status(500).json({
      error: message,
    });
  }
});

export default router;
