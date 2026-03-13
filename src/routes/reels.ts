import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/reels?page=1&limit=10
router.get("/", async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const [reels, total] = await Promise.all([
    prisma.reel.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        creator: { select: { id: true, name: true, handle: true, avatar: true } },
        restaurant: true,
        menuItem: true,
      },
    }),
    prisma.reel.count(),
  ]);

  res.json({ reels, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/reels/discover?q=burger
router.get("/discover", async (req: Request, res: Response): Promise<void> => {
  const q = String(req.query.q || "");
  const reels = await prisma.reel.findMany({
    where: q
      ? {
          OR: [
            { caption: { contains: q, mode: "insensitive" } },
            { hashtags: { has: q } },
            { menuItem: { name: { contains: q, mode: "insensitive" } } },
            { restaurant: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {},
    orderBy: { likes: "desc" },
    take: 20,
    include: {
      creator: { select: { id: true, name: true, handle: true, avatar: true } },
      restaurant: true,
      menuItem: true,
    },
  });
  res.json({ reels });
});

// GET /api/reels/:id
router.get("/:id", async (req: Request, res: Response): Promise<void> => {
  const reel = await prisma.reel.findUnique({
    where: { id: req.params.id },
    include: {
      creator: { select: { id: true, name: true, handle: true, avatar: true } },
      restaurant: true,
      menuItem: true,
    },
  });
  if (!reel) { res.status(404).json({ error: "Reel not found" }); return; }
  res.json(reel);
});

// POST /api/reels/:id/like  (toggle)
router.post("/:id/like", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const reel = await prisma.reel.findUnique({ where: { id: req.params.id } });
  if (!reel) { res.status(404).json({ error: "Reel not found" }); return; }

  // Simple toggle — increment or decrement likes
  const updated = await prisma.reel.update({
    where: { id: req.params.id },
    data: { likes: { increment: 1 } },
    select: { id: true, likes: true },
  });
  res.json(updated);
});

// POST /api/reels  (create)
router.post("/", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const { imageUrl, caption, hashtags, restaurantId, menuItemId } = req.body;
  if (!imageUrl || !caption || !restaurantId || !menuItemId) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const reel = await prisma.reel.create({
    data: {
      imageUrl,
      caption,
      hashtags: hashtags || [],
      creatorId: req.userId!,
      restaurantId,
      menuItemId,
    },
    include: {
      creator: { select: { id: true, name: true, handle: true, avatar: true } },
      restaurant: true,
      menuItem: true,
    },
  });
  res.status(201).json(reel);
});

export default router;
