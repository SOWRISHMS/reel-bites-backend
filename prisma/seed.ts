import { PrismaClient, OrderStatus, NotificationType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // 1. Users
  const hash = await bcrypt.hash("password123", 10);

  const jake = await prisma.user.upsert({
    where: { email: "jake@reelbites.com" },
    update: {},
    create: { email: "jake@reelbites.com", name: "Jake Eats", handle: "jakeeats", avatar: "JE", passwordHash: hash },
  });
  const mia = await prisma.user.upsert({
    where: { email: "mia@reelbites.com" },
    update: {},
    create: { email: "mia@reelbites.com", name: "Mia Foodie", handle: "miafoodie", avatar: "MF", passwordHash: hash },
  });
  const noodle = await prisma.user.upsert({
    where: { email: "noodle@reelbites.com" },
    update: {},
    create: { email: "noodle@reelbites.com", name: "Noodle King", handle: "noodleking", avatar: "NK", passwordHash: hash },
  });
  const paulo = await prisma.user.upsert({
    where: { email: "paulo@reelbites.com" },
    update: {},
    create: { email: "paulo@reelbites.com", name: "Pizza Paulo", handle: "pizzapaulo", avatar: "PP", passwordHash: hash },
  });
  const sweet = await prisma.user.upsert({
    where: { email: "sweet@reelbites.com" },
    update: {},
    create: { email: "sweet@reelbites.com", name: "Sweet Tooth", handle: "sweettooth", avatar: "ST", passwordHash: hash },
  });
  const demo = await prisma.user.upsert({
    where: { email: "demo@reelbites.com" },
    update: {},
    create: { email: "demo@reelbites.com", name: "Demo User", handle: "demouser", avatar: "DU", passwordHash: hash },
  });

  console.log("✅ Users seeded");

  // 2. Restaurants
  const burgerDistrict = await prisma.restaurant.upsert({
    where: { id: "restaurant-1" },
    update: {},
    create: { id: "restaurant-1", name: "Burger District", rating: 4.8, deliveryTime: "25-35 min" },
  });
  const sakuraSushi = await prisma.restaurant.upsert({
    where: { id: "restaurant-2" },
    update: {},
    create: { id: "restaurant-2", name: "Sakura Sushi", rating: 4.9, deliveryTime: "30-40 min" },
  });
  const ramenLab = await prisma.restaurant.upsert({
    where: { id: "restaurant-3" },
    update: {},
    create: { id: "restaurant-3", name: "Ramen Lab", rating: 4.7, deliveryTime: "20-30 min" },
  });
  const napoliFire = await prisma.restaurant.upsert({
    where: { id: "restaurant-4" },
    update: {},
    create: { id: "restaurant-4", name: "Napoli Fire", rating: 4.6, deliveryTime: "25-35 min" },
  });
  const cocoaHouse = await prisma.restaurant.upsert({
    where: { id: "restaurant-5" },
    update: {},
    create: { id: "restaurant-5", name: "Cocoa House", rating: 4.9, deliveryTime: "20-30 min" },
  });

  console.log("✅ Restaurants seeded");

  // 3. Menu Items
  const baconBurger = await prisma.menuItem.upsert({
    where: { id: "menu-1" },
    update: {},
    create: { id: "menu-1", name: "Bacon Smash Burger", price: 14.99, description: "Double patty, aged cheddar, crispy bacon, house sauce on brioche bun", restaurantId: burgerDistrict.id },
  });
  const omakase = await prisma.menuItem.upsert({
    where: { id: "menu-2" },
    update: {},
    create: { id: "menu-2", name: "Premium Omakase Set", price: 45.00, description: "12-piece chef's selection with seasonal fish, miso soup included", restaurantId: sakuraSushi.id },
  });
  const tonkotsu = await prisma.menuItem.upsert({
    where: { id: "menu-3" },
    update: {},
    create: { id: "menu-3", name: "Tonkotsu Ramen", price: 16.50, description: "Rich pork bone broth, chashu, soft egg, bamboo, nori", restaurantId: ramenLab.id },
  });
  const margherita = await prisma.menuItem.upsert({
    where: { id: "menu-4" },
    update: {},
    create: { id: "menu-4", name: "Margherita DOC", price: 18.00, description: "San Marzano tomatoes, buffalo mozzarella, fresh basil, EVOO", restaurantId: napoliFire.id },
  });
  const lavaCake = await prisma.menuItem.upsert({
    where: { id: "menu-5" },
    update: {},
    create: { id: "menu-5", name: "Chocolate Lava Cake", price: 12.00, description: "Warm chocolate fondant with vanilla bean ice cream and fresh berries", restaurantId: cocoaHouse.id },
  });

  console.log("✅ Menu items seeded");

  // 4. Reels (using placeholder image URLs)
  const reelData = [
    { id: "reel-1", imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800", caption: "This bacon cheeseburger is UNREAL 🍔🔥 Best in the city hands down!", hashtags: ["burger", "foodie", "cheeseburger"], likes: 12400, comments: 342, shares: 89, creatorId: jake.id, restaurantId: burgerDistrict.id, menuItemId: baconBurger.id },
    { id: "reel-2", imageUrl: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800", caption: "Fresh omakase experience 🍣✨ Every piece was perfection", hashtags: ["sushi", "omakase", "japanese"], likes: 8700, comments: 198, shares: 156, creatorId: mia.id, restaurantId: sakuraSushi.id, menuItemId: omakase.id },
    { id: "reel-3", imageUrl: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=800", caption: "Tonkotsu ramen that warms the soul 🍜 That broth took 18 hours!", hashtags: ["ramen", "tonkotsu", "noodles"], likes: 15200, comments: 421, shares: 203, creatorId: noodle.id, restaurantId: ramenLab.id, menuItemId: tonkotsu.id },
    { id: "reel-4", imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800", caption: "Straight from the wood-fire oven 🍕 Neapolitan perfection", hashtags: ["pizza", "neapolitan", "woodfired"], likes: 9800, comments: 276, shares: 134, creatorId: paulo.id, restaurantId: napoliFire.id, menuItemId: margherita.id },
    { id: "reel-5", imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800", caption: "Molten chocolate lava cake 🍫 That ooze is everything!", hashtags: ["dessert", "chocolate", "lavacake"], likes: 22100, comments: 567, shares: 312, creatorId: sweet.id, restaurantId: cocoaHouse.id, menuItemId: lavaCake.id },
  ];

  for (const reel of reelData) {
    await prisma.reel.upsert({ where: { id: reel.id }, update: {}, create: reel });
  }

  console.log("✅ Reels seeded");

  // 5. Chat Threads + Messages
  const thread1 = await prisma.chatThread.upsert({
    where: { id: "thread-1" },
    update: {},
    create: { id: "thread-1", name: "Sarah & Crew", isGroup: true },
  });
  await prisma.chatThreadParticipant.upsert({ where: { userId_threadId: { userId: demo.id, threadId: thread1.id } }, update: {}, create: { userId: demo.id, threadId: thread1.id } });
  await prisma.chatThreadParticipant.upsert({ where: { userId_threadId: { userId: jake.id, threadId: thread1.id } }, update: {}, create: { userId: jake.id, threadId: thread1.id } });

  await prisma.message.upsert({
    where: { id: "msg-1" },
    update: {},
    create: { id: "msg-1", body: "Check out this ramen spot! 🍜", threadId: thread1.id, senderId: jake.id },
  });

  const thread2 = await prisma.chatThread.upsert({
    where: { id: "thread-2" },
    update: {},
    create: { id: "thread-2", name: "Mike Chen", isGroup: false },
  });
  await prisma.chatThreadParticipant.upsert({ where: { userId_threadId: { userId: demo.id, threadId: thread2.id } }, update: {}, create: { userId: demo.id, threadId: thread2.id } });
  await prisma.chatThreadParticipant.upsert({ where: { userId_threadId: { userId: mia.id, threadId: thread2.id } }, update: {}, create: { userId: mia.id, threadId: thread2.id } });

  await prisma.message.upsert({
    where: { id: "msg-2" },
    update: {},
    create: { id: "msg-2", body: "Wanna split that pizza order?", threadId: thread2.id, senderId: mia.id },
  });

  console.log("✅ Threads & messages seeded");

  // 6. Notifications
  const notifData = [
    { id: "notif-1", type: NotificationType.MESSAGE, title: "Sarah & Crew", body: "Check out this ramen spot! 🍜", read: false, userId: demo.id },
    { id: "notif-2", type: NotificationType.ORDER, title: "Order #4821", body: "Bacon Smash Burger from Burger District", read: false, userId: demo.id },
    { id: "notif-3", type: NotificationType.MESSAGE, title: "Mike Chen", body: "Wanna split that pizza order?", read: false, userId: demo.id },
    { id: "notif-4", type: NotificationType.LIKE, title: "Pizza Paulo", body: "liked your comment on their reel", read: true, userId: demo.id },
    { id: "notif-5", type: NotificationType.PROMO, title: "🔥 Flash Deal", body: "50% off desserts at Cocoa House — 2 hours left!", read: true, userId: demo.id },
  ];
  for (const n of notifData) {
    await prisma.notification.upsert({ where: { id: n.id }, update: {}, create: n });
  }

  // 7. Sample order
  const order = await prisma.order.upsert({
    where: { id: "order-demo-1" },
    update: {},
    create: { id: "order-demo-1", status: OrderStatus.PREPARING, total: 14.99, userId: demo.id },
  });
  await prisma.orderItem.upsert({
    where: { id: "orderitem-1" },
    update: {},
    create: { id: "orderitem-1", orderId: order.id, menuItemId: baconBurger.id, quantity: 1, price: 14.99 },
  });

  console.log("✅ Notifications & orders seeded");
  console.log("🎉 Seeding complete!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
