import { prisma } from "../src/lib/prisma";

async function resetToOriginalPrices() {
  console.log("🔄 Resetting to Original Premium USD Prices...");

  const seedPrices: Record<string, number> = {
    'MacBook Pro 16" M3 Max': 3499.00,
    'Dell XPS 15': 2299.00,
    'Razer Blade 16': 3599.00,
    'ASUS ROG Zephyrus G14': 1599.00,
    'Microsoft Surface Laptop 5': 999.00,
    'iPhone 15 Pro Max': 1199.00,
    'Samsung Galaxy S24 Ultra': 1299.00,
    'Google Pixel 8 Pro': 999.00,
    'OnePlus 12': 799.00,
    'Nothing Phone (2)': 599.00,
    'Sony WH-1000XM5': 398.00,
    'Bose QuietComfort Ultra': 429.00,
    'AirPods Pro (2nd Gen)': 249.00,
    'Sennheiser Momentum 4': 349.00,
    'Sonos Era 300': 449.00,
    'PlayStation 5': 499.00,
    'Xbox Series X': 499.00,
    'Nintendo Switch OLED': 349.00,
    'Logitech G Pro X Superlight': 159.00,
    'SteelSeries Arctis Nova Pro': 349.00,
    'Sony Alpha a7 IV': 2499.00,
    'Canon EOS R6 Mark II': 2499.00,
    'Fujifilm X-T5': 1699.00,
    'GoPro HERO12 Black': 399.00,
    'DJI Mini 4 Pro': 759.00,
    'Philips Hue Starter Kit': 199.00,
    'Nest Learning Thermostat': 249.00,
    'Ring Video Doorbell Pro 2': 249.00,
    'Echo Studio': 199.00,
    'Apple HomePod (2nd Gen)': 299.00,
    'Anker 737 Power Bank': 149.00,
    'Apple MagSafe Charger': 39.00,
    'SanDisk 1TB Extreme Portable SSD': 109.00,
    'Keychron K2 Mechanical Keyboard': 79.00,
    'Satechi USB-C Multi-Port Adapter': 89.00,
    'Kindle Paperwhite': 149.00,
    'Apple Watch Series 9': 399.00,
    'Fitbit Charge 6': 159.00,
    'LG C3 65" OLED TV': 1599.00,
    'NVIDIA GeForce RTX 4080 Super': 999.00,
    'Google phone ': 699.00
  };

  const products = await prisma.product.findMany();

  for (const p of products) {
    if (seedPrices[p.name]) {
      await prisma.product.update({
        where: { id: p.id },
        data: { price: seedPrices[p.name] }
      });
      console.log(`✅ Reset ${p.name} -> $${seedPrices[p.name]}`);
    } else {
        // For products not in seed, ensure they aren't thousands of dollars unless they look like desktops
        if (p.price > 10000) {
            const normalized = p.price / 80; // Assuming they were scaled by 80
            await prisma.product.update({
                where: { id: p.id },
                data: { price: normalized }
            });
            console.log(`⚡ Normalized ${p.name} -> $${normalized.toFixed(2)}`);
        }
    }
  }

  console.log("✨ All prices restored to Original Real-world USD values.");
}

resetToOriginalPrices();
