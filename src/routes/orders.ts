import { Router, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

const orderSchema = z.object({
  items: z.array(
    z.object({
      menuItemId: z.string(),
      quantity: z.number().int().positive(),
    })
  ),
});

// POST /api/orders
router.post("/", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const result = orderSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() });
    return;
  }
  const { items } = result.data;

  // Calculate total price by fetching menu items
  let total = 0;
  const orderItemsData = [];

  for (const item of items) {
    const menuItem = await prisma.menuItem.findUnique({ where: { id: item.menuItemId } });
    if (!menuItem) {
      res.status(404).json({ error: `MenuItem ${item.menuItemId} not found` });
      return;
    }
    total += menuItem.price * item.quantity;
    orderItemsData.push({
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      price: menuItem.price, // store snapshot of price
    });
  }

  const order = await prisma.order.create({
    data: {
      userId: req.userId!,
      total,
      status: "CONFIRMED",
      items: { create: orderItemsData },
    },
    include: { items: { include: { menuItem: true } } },
  });

  // Create a notification for the order
  await prisma.notification.create({
    data: {
      userId: req.userId!,
      type: "ORDER",
      title: `Order #${order.id.slice(-4)}`,
      body: "Your order has been confirmed and is being prepared.",
    },
  });

  res.status(201).json(order);
});

// GET /api/orders
router.get("/", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const orders = await prisma.order.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { menuItem: true } } },
  });
  res.json({ orders });
});

// GET /api/orders/:id
router.get("/:id", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: { items: { include: { menuItem: true } } },
  });

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (order.userId !== req.userId!) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  res.json(order);
});

// PATCH /api/orders/:id/status (Internal/Admin use)
router.patch("/:id/status", async (req: Request, res: Response): Promise<void> => {
  const { status } = req.body;
  if (!["CONFIRMED", "PREPARING", "ON_THE_WAY", "DELIVERED"].includes(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }

  const order = await prisma.order.update({
    where: { id: req.params.id },
    data: { status },
  });

  // Create notification
  await prisma.notification.create({
    data: {
      userId: order.userId,
      type: "ORDER",
      title: `Order #${order.id.slice(-4)} Update`,
      body: `Your order is now ${status.replace(/_/g, " ").toLowerCase()}`,
    },
  });

  res.json(order);
});

export default router;
