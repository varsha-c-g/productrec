const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient({});

async function main() {
  console.log('Seeding database with expanded electronics catalog...');

  // Create Categories
  const categoriesData = [
    { name: 'Laptops', description: 'High-performance laptops for work and play' },
    { name: 'Smartphones', description: 'Latest mobile devices' },
    { name: 'Audio', description: 'Headphones, earbuds, and speakers' },
    { name: 'Gaming', description: 'Consoles, PC parts, and accessories' },
    { name: 'Cameras', description: 'DSLRs, mirrorless and action cameras' },
    { name: 'Smart Home', description: 'Automation and intelligent home devices' },
    { name: 'Accessories', description: 'Cables, chargers, and more' },
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
    categories[cat.name] = created;
  }

  // Create Admin User
  const adminPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@electrostore.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@electrostore.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  // Create User
  const userPassword = await bcrypt.hash('user123', 10);
  await prisma.user.upsert({
    where: { email: 'user@electrostore.com' },
    update: {},
    create: {
      name: 'Test User',
      email: 'user@electrostore.com',
      password: userPassword,
      role: 'USER',
    },
  });

  // Create Products (Total 40+)
  const products = [
    // Laptops
    { name: 'MacBook Pro 16" M3 Max', description: 'The ultimate pro laptop with Apple M3 Max chip.', price: 3499.00, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', brand: 'Apple', categoryId: categories['Laptops'].id, inventory: 15 },
    { name: 'Dell XPS 15', description: 'Stunning OLED display with Intel Core i9.', price: 2299.00, image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80', brand: 'Dell', categoryId: categories['Laptops'].id, inventory: 20 },
    { name: 'Razer Blade 16', description: 'Gaming powerhouse with RTX 4090.', price: 3599.00, image: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80', brand: 'Razer', categoryId: categories['Laptops'].id, inventory: 10 },
    { name: 'ASUS ROG Zephyrus G14', description: 'Compact gaming excellence.', price: 1599.00, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', brand: 'ASUS', categoryId: categories['Laptops'].id, inventory: 25 },
    { name: 'Microsoft Surface Laptop 5', description: 'Sleek design meets performance.', price: 999.00, image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80', brand: 'Microsoft', categoryId: categories['Laptops'].id, inventory: 30 },
    
    // Smartphones
    { name: 'iPhone 15 Pro Max', description: 'Titanium design, A17 Pro chip.', price: 1199.00, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80', brand: 'Apple', categoryId: categories['Smartphones'].id, inventory: 50 },
    { name: 'Samsung Galaxy S24 Ultra', description: 'AI-powered photography.', price: 1299.00, image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80', brand: 'Samsung', categoryId: categories['Smartphones'].id, inventory: 45 },
    { name: 'Google Pixel 8 Pro', description: 'The best of Google AI in a phone.', price: 999.00, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80', brand: 'Google', categoryId: categories['Smartphones'].id, inventory: 40 },
    { name: 'OnePlus 12', description: 'Fast and smooth experience.', price: 799.00, image: 'https://images.unsplash.com/photo-1678911820864-e2c567c655d7?auto=format&fit=crop&w=800&q=80', brand: 'OnePlus', categoryId: categories['Smartphones'].id, inventory: 35 },
    { name: 'Nothing Phone (2)', description: 'Unique glyph interface.', price: 599.00, image: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?auto=format&fit=crop&w=800&q=80', brand: 'Nothing', categoryId: categories['Smartphones'].id, inventory: 20 },

    // Audio
    { name: 'Sony WH-1000XM5', description: 'Industry-leading noise cancellation.', price: 398.00, image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80', brand: 'Sony', categoryId: categories['Audio'].id, inventory: 100 },
    { name: 'Bose QuietComfort Ultra', description: 'Immersive sound and comfort.', price: 429.00, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', brand: 'Bose', categoryId: categories['Audio'].id, inventory: 80 },
    { name: 'AirPods Pro (2nd Gen)', description: 'Magic in your ears.', price: 249.00, image: 'https://images.unsplash.com/photo-1588423770574-010ce358651a?auto=format&fit=crop&w=800&q=80', brand: 'Apple', categoryId: categories['Audio'].id, inventory: 150 },
    { name: 'Sennheiser Momentum 4', description: 'Audiophile grade wireless sound.', price: 349.00, image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80', brand: 'Sennheiser', categoryId: categories['Audio'].id, inventory: 60 },
    { name: 'Sonos Era 300', description: 'Spatial audio pioneer.', price: 449.00, image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', brand: 'Sonos', categoryId: categories['Audio'].id, inventory: 40 },

    // Gaming
    { name: 'PlayStation 5', description: 'Experience lightning-fast loading.', price: 499.00, image: 'https://images.unsplash.com/photo-1606813907291-d86ebb9c74ad?auto=format&fit=crop&w=800&q=80', brand: 'Sony', categoryId: categories['Gaming'].id, inventory: 30 },
    { name: 'Xbox Series X', description: 'The most powerful Xbox ever.', price: 499.00, image: 'https://images.unsplash.com/photo-1621259182978-f09e5e2ca091?auto=format&fit=crop&w=800&q=80', brand: 'Microsoft', categoryId: categories['Gaming'].id, inventory: 25 },
    { name: 'Nintendo Switch OLED', description: 'Vibrant 7-inch OLED screen.', price: 349.00, image: 'https://images.unsplash.com/photo-1578303321116-f73b5d3a39f6?auto=format&fit=crop&w=800&q=80', brand: 'Nintendo', categoryId: categories['Gaming'].id, inventory: 60 },
    { name: 'Logitech G Pro X Superlight', description: 'Ultra-lightweight gaming mouse.', price: 159.00, image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80', brand: 'Logitech', categoryId: categories['Gaming'].id, inventory: 100 },
    { name: 'SteelSeries Arctis Nova Pro', description: 'The ultimate gaming headset.', price: 349.00, image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80', brand: 'SteelSeries', categoryId: categories['Gaming'].id, inventory: 45 },

    // Cameras
    { name: 'Sony Alpha a7 IV', description: 'Perfect for photography and video.', price: 2499.00, image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', brand: 'Sony', categoryId: categories['Cameras'].id, inventory: 12 },
    { name: 'Canon EOS R6 Mark II', description: 'Versatile mirrorless performance.', price: 2499.00, image: 'https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?auto=format&fit=crop&w=800&q=80', brand: 'Canon', categoryId: categories['Cameras'].id, inventory: 15 },
    { name: 'Fujifilm X-T5', description: 'The photographer\'s camera.', price: 1699.00, image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80', brand: 'Fujifilm', categoryId: categories['Cameras'].id, inventory: 10 },
    { name: 'GoPro HERO12 Black', description: 'The most versatile action camera.', price: 399.00, image: 'https://images.unsplash.com/photo-1565106430482-8f6e74349ca1?auto=format&fit=crop&w=800&q=80', brand: 'GoPro', categoryId: categories['Cameras'].id, inventory: 50 },
    { name: 'DJI Mini 4 Pro', description: 'Mini drone with pro features.', price: 759.00, image: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=800&q=80', brand: 'DJI', categoryId: categories['Cameras'].id, inventory: 20 },

    // Smart Home
    { name: 'Philips Hue Starter Kit', description: 'Personal wireless lighting.', price: 199.00, image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80', brand: 'Philips', categoryId: categories['Smart Home'].id, inventory: 40 },
    { name: 'Nest Learning Thermostat', description: 'Save energy and stay comfortable.', price: 249.00, image: 'https://images.unsplash.com/photo-1585332959449-b4a185e49bca?auto=format&fit=crop&w=800&q=80', brand: 'Google', categoryId: categories['Smart Home'].id, inventory: 30 },
    { name: 'Ring Video Doorbell Pro 2', description: 'Head-to-toe HD video.', price: 249.00, image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80', brand: 'Ring', categoryId: categories['Smart Home'].id, inventory: 50 },
    { name: 'Echo Studio', description: 'High-fidelity smart speaker.', price: 199.00, image: 'https://images.unsplash.com/photo-1589492477829-5e65395b66cc?auto=format&fit=crop&w=800&q=80', brand: 'Amazon', categoryId: categories['Smart Home'].id, inventory: 70 },
    { name: 'Apple HomePod (2nd Gen)', description: 'The ultimate home sound.', price: 299.00, image: 'https://images.unsplash.com/photo-1512446816042-444d641267d4?auto=format&fit=crop&w=800&q=80', brand: 'Apple', categoryId: categories['Smart Home'].id, inventory: 45 },

    // Accessories
    { name: 'Anker 737 Power Bank', description: 'Ultra-powerful 140W charging.', price: 149.00, image: 'https://images.unsplash.com/photo-1619134003058-297594951479?auto=format&fit=crop&w=800&q=80', brand: 'Anker', categoryId: categories['Accessories'].id, inventory: 120 },
    { name: 'Apple MagSafe Charger', description: 'Snap on for fast charging.', price: 39.00, image: 'https://images.unsplash.com/photo-1605462863863-10d9e47e15ee?auto=format&fit=crop&w=800&q=80', brand: 'Apple', categoryId: categories['Accessories'].id, inventory: 200 },
    { name: 'SanDisk 1TB Extreme Portable SSD', description: 'Rugged storage for pros.', price: 109.00, image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=800&q=80', brand: 'SanDisk', categoryId: categories['Accessories'].id, inventory: 80 },
    { name: 'Keychron K2 Mechanical Keyboard', description: 'Compact wireless typing.', price: 79.00, image: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=800&q=80', brand: 'Keychron', categoryId: categories['Accessories'].id, inventory: 50 },
    { name: 'Satechi USB-C Multi-Port Adapter', description: 'All the ports you need.', price: 89.00, image: 'https://images.unsplash.com/photo-1544006659-f0b21f04cb1d?auto=format&fit=crop&w=800&q=80', brand: 'Satechi', categoryId: categories['Accessories'].id, inventory: 100 },
    
    // Additional Mixed
    { name: 'Kindle Paperwhite', description: 'Purpose-built for reading.', price: 149.00, image: 'https://images.unsplash.com/photo-1592434134753-a70baf7979d7?auto=format&fit=crop&w=800&q=80', brand: 'Amazon', categoryId: categories['Accessories'].id, inventory: 90 },
    { name: 'Apple Watch Series 9', description: 'Smarter. Brighter. Mightier.', price: 399.00, image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80', brand: 'Apple', categoryId: categories['Smartphones'].id, inventory: 75 },
    { name: 'Fitbit Charge 6', description: 'Advanced fitness and health tracker.', price: 159.00, image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=800&q=80', brand: 'Fitbit', categoryId: categories['Smartphones'].id, inventory: 110 },
    { name: 'LG C3 65" OLED TV', description: 'Perfect black, infinite contrast.', price: 1599.00, image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80', brand: 'LG', categoryId: categories['Gaming'].id, inventory: 15 },
    { name: 'NVIDIA GeForce RTX 4080 Super', description: 'Beyond fast for gamers.', price: 999.00, image: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=800&q=80', brand: 'NVIDIA', categoryId: categories['Gaming'].id, inventory: 8 },
  ];

  for (const product of products) {
    const existing = await prisma.product.findFirst({
      where: { name: product.name }
    });

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: product
      });
    } else {
      await prisma.product.create({
        data: product
      });
    }
  }

  console.log(`Database seeded with ${products.length} products!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
