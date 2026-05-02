import { prisma } from "../src/lib/prisma";

async function updatePrices() {
  console.log("🚀 Initializing Premium Price Correction...");

  const updates = [
    { name: "Premium Wireless Headphones", price: 349.99 },
    { name: "UltraWide Gaming Monitor", price: 899.99 },
    { name: "Mechanical RGB Keyboard", price: 159.99 },
    { name: "Neural Link Laptop", price: 2499.00 },
    { name: "AI Smart Watch", price: 399.00 },
    { name: "Quantum VR Headset", price: 599.99 },
    { name: "CyberCore Desktop", price: 3200.00 },
    { name: "HydroCool CPU Cooler", price: 129.99 },
  ];

  for (const item of updates) {
    try {
      await prisma.product.update({
        where: { name: item.name },
        data: { price: item.price }
      });
      console.log(`✅ ${item.name} -> $${item.price}`);
    } catch (e) {
      // If product doesn't exist by name, skip or log
      console.log(`⚠️  Could not find ${item.name}, skipping.`);
    }
  }

  // Update any other products to at least $99 to ensure no "too low" prices
  const lowProducts = await prisma.product.findMany({
    where: { price: { lt: 50 } }
  });

  for (const p of lowProducts) {
    await prisma.product.update({
      where: { id: p.id },
      data: { price: p.price * 10 + 99.99 } // Scale up low prices
    });
    console.log(`⚡ Scaled up ${p.name} to $${(p.price * 10 + 99.99).toFixed(2)}`);
  }

  console.log("✨ Price Correction Complete.");
}

updatePrices();
