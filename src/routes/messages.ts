import { Router, Request, Response } from "express";
import { Server } from "socket.io";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";

export default function messageRoutes(io: Server) {
  const router = Router();

  // GET /api/messages/threads
  router.get("/threads", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    const participantRecords = await prisma.chatThreadParticipant.findMany({
      where: { userId: req.userId! },
      include: {
        thread: {
          include: {
            participants: { include: { user: { select: { id: true, name: true, avatar: true } } } },
            messages: { orderBy: { createdAt: "desc" }, take: 1 }, // get last message
          },
        },
      },
    });

    const threads = participantRecords.map((p) => {
      const t = p.thread;
      // If it's a 1-on-1, determine the other user to use their name/avatar as the thread's "name"
      let name = t.name;
      let avatar = "G";
      if (!t.isGroup) {
        const otherParticipant = t.participants.find((part) => part.userId !== req.userId!);
        if (otherParticipant) {
          name = otherParticipant.user.name;
          avatar = otherParticipant.user.avatar;
        }
      }

      return {
        id: t.id,
        name,
        avatar,
        isGroup: t.isGroup,
        lastMessage: t.messages[0]?.body || "",
        lastMessageAt: t.messages[0]?.createdAt || t.createdAt,
        unread: 0, // Simplified for now
      };
    });

    res.json({ threads: threads.sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime()) });
  });

  // GET /api/messages/threads/:id
  router.get("/threads/:id", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    // Check access
    const participant = await prisma.chatThreadParticipant.findUnique({
      where: { userId_threadId: { userId: req.userId!, threadId: req.params.id } },
    });
    if (!participant) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    const messages = await prisma.message.findMany({
      where: { threadId: req.params.id },
      orderBy: { createdAt: "asc" },
      include: { sender: { select: { id: true, name: true, avatar: true } } },
    });

    res.json({ messages });
  });

  const sendSchema = z.object({ body: z.string().min(1) });

  // POST /api/messages/threads/:id
  router.post("/threads/:id", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    const result = sendSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: "Message body is required" });
      return;
    }

    const participant = await prisma.chatThreadParticipant.findUnique({
      where: { userId_threadId: { userId: req.userId!, threadId: req.params.id } },
    });
    if (!participant) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    const message = await prisma.message.create({
      data: {
        body: result.data.body,
        threadId: req.params.id,
        senderId: req.userId!,
      },
      include: { sender: { select: { id: true, name: true, avatar: true } } },
    });

    // Notify connected clients via Socket.IO
    io.to(`thread:${req.params.id}`).emit("new_message", message);

    res.status(201).json(message);
  });

  return router;
}
