import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { getAllowedOrigins } from "./config/allowedOrigins.js";
import { connectDB } from "./config/db.js";
import chatbotRouter from "./routes/chatbot.js";
import contactRouter from "./routes/contact.js";
import authRouter from "./routes/auth.routes.js";
import petRouter from "./routes/pet.routes.js";
import bookingRouter from "./routes/booking.routes.js";
import communityRouter from "./routes/community.routes.js";
import usersRouter from "./routes/users.routes.js";
import locationRouter from "./routes/location.routes.js";
import emergencyRouter from "./routes/emergency.routes.js";
import reportRouter from "./routes/report.routes.js";
import eventRouter from "./routes/event.routes.js";
import { globalErrorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const allowedOrigins = getAllowedOrigins();

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "petconnect-backend" });
});

app.use("/api", async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRouter);
app.use("/api/pets", petRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/community", communityRouter);
app.use("/api/users", usersRouter);
app.use("/api/chatbot", chatbotRouter);
app.use("/api/contact", contactRouter);
app.use("/api/location", locationRouter);
app.use("/api/emergency", emergencyRouter);
app.use("/api/reports", reportRouter);
app.use("/api/events", eventRouter);

// Global error handler (must be last)
app.use(globalErrorHandler);

export default app;
