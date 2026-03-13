import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

// GET /api/restaurants
router.get("/", async (_req: Request, res: Response): Promise<void> => {
  const restaurants = await prisma.restaurant.findMany({
    include: { menuItems: true },
    orderBy: { rating: "desc" },
  });
  res.json({ restaurants });
});

// GET /api/restaurants/:id
router.get("/:id", async (req: Request, res: Response): Promise<void> => {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: req.params.id },
    include: { menuItems: true },
  });
  if (!restaurant) { res.status(404).json({ error: "Restaurant not found" }); return; }
  res.json(restaurant);
});

export default router;
