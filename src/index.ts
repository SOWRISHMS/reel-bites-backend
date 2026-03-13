import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth";
import reelRoutes from "./routes/reels";
import restaurantRoutes from "./routes/restaurants";
import orderRoutes from "./routes/orders";
import messageRoutes from "./routes/messages";
import notificationRoutes from "./routes/notifications";

dotenv.config();

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:8080",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:8080", credentials: true }));
app.use(express.json());

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/reels", reelRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/messages", messageRoutes(io));
app.use("/api/notifications", notificationRoutes);

// Socket.IO
io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("join_thread", (threadId: string) => {
    socket.join(`thread:${threadId}`);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🚀 Reel-Bites API running on http://localhost:${PORT}`);
});
