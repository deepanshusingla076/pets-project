import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import ChatMessage from "../models/ChatMessage.js";
import { getAllowedOrigins } from "./allowedOrigins.js";

let io = null;
const JWT_SECRET = process.env.JWT_SECRET;
const allowedOrigins = getAllowedOrigins();

/**
 * Initialize Socket.IO with the HTTP server.
 */
export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Origin not allowed by CORS"));
      },
      credentials: true,
    },
  });

  // JWT authentication middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error("Authentication required"));
    }
    try {
      if (!JWT_SECRET) {
        return next(new Error("Server authentication is not configured"));
      }
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.user = { userId: decoded.id, role: decoded.role };
      next();
    } catch (err) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id} (user: ${socket.user.userId})`);

    // Join a chat channel
    socket.on("join_channel", async (channel) => {
      const validChannels = ["general", "medical", "grooming", "playdate"];
      if (!validChannels.includes(channel)) return;

      // Leave all other channels first
      validChannels.forEach((ch) => socket.leave(ch));
      socket.join(channel);

      // Send recent message history (last 50)
      try {
        const messages = await ChatMessage.find({ channel })
          .sort({ createdAt: -1 })
          .limit(50)
          .lean();
        socket.emit("message_history", messages.reverse());
      } catch (err) {
        console.error("Error fetching message history:", err.message);
      }

      // Notify channel about user count
      const roomSize = io.sockets.adapter.rooms.get(channel)?.size || 0;
      io.to(channel).emit("user_count", { channel, count: roomSize });
    });

    // Send a message
    socket.on("send_message", async (data) => {
      const { content, channel, authorName } = data;
      if (!content || !channel) return;

      try {
        const message = await ChatMessage.create({
          author: socket.user.userId,
          authorName: authorName || "Anonymous",
          content,
          channel,
        });

        const msgObj = message.toObject();
        io.to(channel).emit("new_message", msgObj);
      } catch (err) {
        console.error("Error saving message:", err.message);
      }
    });

    // Typing indicator
    socket.on("typing", (data) => {
      const { channel, userName } = data;
      if (channel) {
        socket.to(channel).emit("user_typing", { userId: socket.user.userId, userName });
      }
    });

    socket.on("stop_typing", (data) => {
      const { channel } = data;
      if (channel) {
        socket.to(channel).emit("user_stop_typing", { userId: socket.user.userId });
      }
    });

    // Leave channel
    socket.on("leave_channel", (channel) => {
      socket.leave(channel);
      const roomSize = io.sockets.adapter.rooms.get(channel)?.size || 0;
      io.to(channel).emit("user_count", { channel, count: roomSize });
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

/**
 * Get the Socket.IO instance (for emitting from other parts of the app).
 */
export function getIO() {
  return io;
}
