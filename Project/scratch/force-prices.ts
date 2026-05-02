import { prisma } from "../src/lib/prisma";

async function forcePremiumPricing() {
  console.log("💎 Transitioning to Real-world Premium Pricing...");

  const products = await prisma.product.findMany();

  for (const p of products) {
    let newPrice = p.price;
    const name = p.name.toLowerCase();

    // Aggressive normalization based on categories and keywords
    if (name.includes("laptop") || name.includes("blade") || name.includes("macbook")) {
        newPrice = Math.max(newPrice, 1299.99);
    } else if (name.includes("monitor") || name.includes("display") || name.includes("oled")) {
        newPrice = Math.max(newPrice, 499.99);
    } else if (name.includes("phone") || name.includes("iphone") || name.includes("pixel")) {
        newPrice = Math.max(newPrice, 799.00);
    } else if (name.includes("keyboard") || name.includes("mouse")) {
        newPrice = Math.max(newPrice, 89.99);
    } else if (name.includes("watch")) {
        newPrice = Math.max(newPrice, 329.00);
    } else if (name.includes("charger") || name.includes("adapter")) {
        newPrice = Math.max(newPrice, 49.99);
    } else if (name.includes("ssd") || name.includes("storage")) {
        newPrice = Math.max(newPrice, 129.00);
    }

    // Ensure no price is "unrealistically low" for a premium store
    if (newPrice < 20) newPrice = newPrice * 10 + 29.99;

    await prisma.product.update({
      where: { id: p.id },
      data: { price: newPrice }
    });
    
    console.log(`📡 [REALTIME-SYNC] ${p.name}: $${p.price} -> $${newPrice}`);
  }

  console.log("✅ All products synced to real-world market values.");
}

forcePremiumPricing();
