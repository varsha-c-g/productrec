import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const imageMapping: Record<string, string> = {
  // Laptops
  'MacBook Pro 16" M3 Max': 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
  'Dell XPS 15': 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80',
  'Razer Blade 16': 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80',
  'ASUS ROG Zephyrus G14': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
  'Microsoft Surface Laptop 5': 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80',

  // Smartphones
  'iPhone 15 Pro Max': 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
  'Samsung Galaxy S24 Ultra': 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80',
  'Google Pixel 8 Pro': 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
  'OnePlus 12': 'https://images.unsplash.com/photo-1678911820864-e2c567c655d7?auto=format&fit=crop&w=800&q=80',
  'Nothing Phone (2)': 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?auto=format&fit=crop&w=800&q=80',

  // Audio
  'Sony WH-1000XM5': 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80',
  'Bose QuietComfort Ultra': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  'AirPods Pro (2nd Gen)': 'https://images.unsplash.com/photo-1588423770574-010ce358651a?auto=format&fit=crop&w=800&q=80',
  'Sennheiser Momentum 4': 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80',
  'Sonos Era 300': 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',

  // Gaming
  'PlayStation 5': 'https://images.unsplash.com/photo-1606813907291-d86ebb9c74ad?auto=format&fit=crop&w=800&q=80',
  'Xbox Series X': 'https://images.unsplash.com/photo-1621259182978-f09e5e2ca091?auto=format&fit=crop&w=800&q=80',
  'Nintendo Switch OLED': 'https://images.unsplash.com/photo-1578303321116-f73b5d3a39f6?auto=format&fit=crop&w=800&q=80',
  'Logitech G Pro X Superlight': 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80',
  'SteelSeries Arctis Nova Pro': 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',

  // Cameras
  'Sony Alpha a7 IV': 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
  'Canon EOS R6 Mark II': 'https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?auto=format&fit=crop&w=800&q=80',
  'Fujifilm X-T5': 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80',
  'GoPro HERO12 Black': 'https://images.unsplash.com/photo-1565106430482-8f6e74349ca1?auto=format&fit=crop&w=800&q=80',
  'DJI Mini 4 Pro': 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=800&q=80',

  // Smart Home
  'Philips Hue Starter Kit': 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80',
  'Nest Learning Thermostat': 'https://images.unsplash.com/photo-1585332959449-b4a185e49bca?auto=format&fit=crop&w=800&q=80',
  'Ring Video Doorbell Pro 2': 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
  'Echo Studio': 'https://images.unsplash.com/photo-1589492477829-5e65395b66cc?auto=format&fit=crop&w=800&q=80',
  'Apple HomePod (2nd Gen)': 'https://images.unsplash.com/photo-1512446816042-444d641267d4?auto=format&fit=crop&w=800&q=80',
};

async function main() {
  console.log('Synchronizing product images with relevant high-res assets...');
  
  for (const [name, imageUrl] of Object.entries(imageMapping)) {
    const product = await prisma.product.findUnique({
      where: { name }
    });

    if (product) {
      await prisma.product.update({
        where: { id: product.id },
        data: { image: imageUrl }
      });
      console.log(`Updated ${name} with related image.`);
    }
  }
  
  console.log('Image synchronization complete!');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
