import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/notifications
router.get("/", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: "desc" },
  });
  
  const unreadCount = notifications.filter(n => !n.read).length;

  res.json({ notifications, unreadCount });
});

// PATCH /api/notifications/read-all
router.patch("/read-all", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const result = await prisma.notification.updateMany({
    where: { userId: req.userId!, read: false },
    data: { read: true },
  });
  
  res.json({ success: true, count: result.count });
});

export default router;
