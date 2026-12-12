import "dotenv/config";
import { createServer } from "http";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { initSocket } from "./config/socket.js";

const port = Number(process.env.PORT) || 5000;
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required. Set it in backend/.env before starting the server.");
}

// Connect to MongoDB
await connectDB();

// Create HTTP server and attach Socket.IO
const httpServer = createServer(app);
initSocket(httpServer);

httpServer.listen(port, () => {
  console.log(`PetConnect backend running on http://localhost:${port}`);
  console.log(`Socket.IO ready for real-time connections`);
});

httpServer.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use. Stop the other process or set PORT=5001 (or another free port) in backend/.env. On macOS, port 5000 is often taken by AirPlay Receiver — typical symptom: CORS errors in the browser because the request never hits this API.`
    );
    return;
  }

  console.error("Server failed to start:", error.message);
});
