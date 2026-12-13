import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const [{ default: app }, { connectDB }, { initSocket }] = await Promise.all([
  import("./app.js"),
  import("./config/db.js"),
  import("./config/socket.js"),
]);

const port = Number(process.env.PORT) || 5000;
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required. Set it in backend/.env before starting the server.");
}

await connectDB();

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
