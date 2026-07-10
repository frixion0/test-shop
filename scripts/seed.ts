import { db } from '../src/lib/db';
import * as crypto from 'crypto';

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function seed() {
  console.log('Seeding database...');

  // Create categories
  const categories = await Promise.all([
    db.category.create({
      data: {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Latest gadgets and tech essentials',
        image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=300&fit=crop',
      },
    }),
    db.category.create({
      data: {
        name: 'Clothing',
        slug: 'clothing',
        description: 'Fashion for every occasion',
        image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=300&fit=crop',
      },
    }),
    db.category.create({
      data: {
        name: 'Home & Kitchen',
        slug: 'home-kitchen',
        description: 'Everything for your home',
        image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop',
      },
    }),
    db.category.create({
      data: {
        name: 'Books',
        slug: 'books',
        description: 'Bestsellers and new releases',
        image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=300&fit=crop',
      },
    }),
    db.category.create({
      data: {
        name: 'Sports & Outdoors',
        slug: 'sports-outdoors',
        description: 'Gear up for adventure',
        image: 'https://images.unsplash.com/photo-1461896836934-bd45ba8fcf9b?w=400&h=300&fit=crop',
      },
    }),
    db.category.create({
      data: {
        name: 'Beauty & Personal Care',
        slug: 'beauty-personal-care',
        description: 'Look and feel your best',
        image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=300&fit=crop',
      },
    }),
  ]);

  // Create products
  const products = [
    // Electronics
    { name: 'Wireless Noise-Canceling Headphones', description: 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio. Features Bluetooth 5.3, multipoint connection, and a comfortable fit for all-day wear. The built-in microphone array ensures clear calls in any environment.', price: 249.99, comparePrice: 349.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', categoryId: categories[0].id, stock: 45, rating: 4.7, reviewCount: 2341, featured: true },
    { name: 'Ultra-Slim Laptop 15"', description: 'Powerful 15.6-inch laptop featuring the latest processor, 16GB RAM, and 512GB SSD. The stunning 4K display delivers vibrant colors, while the all-day battery keeps you productive. Perfect for professionals and creatives who need performance on the go.', price: 1299.99, comparePrice: 1499.99, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop', categoryId: categories[0].id, stock: 20, rating: 4.5, reviewCount: 892, featured: true },
    { name: 'Smart Watch Series X', description: 'Advanced smartwatch with always-on AMOLED display, health monitoring suite including ECG, SpO2, and stress tracking. Water-resistant to 50m with GPS built-in. Receive notifications, track workouts, and monitor your health 24/7.', price: 399.99, comparePrice: 449.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', categoryId: categories[0].id, stock: 60, rating: 4.6, reviewCount: 1567, featured: true },
    { name: 'Wireless Earbuds Pro', description: 'True wireless earbuds with adaptive noise cancellation, spatial audio, and a customizable fit. The compact charging case provides up to 30 hours of total listening time. IPX5 water-resistant for workouts and commutes.', price: 179.99, comparePrice: 199.99, image: 'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=400&h=400&fit=crop', categoryId: categories[0].id, stock: 120, rating: 4.4, reviewCount: 3201, featured: false },
    { name: '4K Ultra HD Webcam', description: 'Professional-grade webcam with 4K resolution, auto-focus, and built-in ring light. Perfect for video calls, streaming, and content creation. Features dual noise-canceling microphones and a privacy shutter.', price: 129.99, comparePrice: null, image: 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400&h=400&fit=crop', categoryId: categories[0].id, stock: 80, rating: 4.3, reviewCount: 567, featured: false },
    { name: 'Portable Bluetooth Speaker', description: 'Waterproof portable speaker with 360-degree sound, 20-hour battery life, and rugged design. Pairs easily with any Bluetooth device and supports multi-speaker pairing for stereo sound. Perfect for outdoor adventures.', price: 89.99, comparePrice: 119.99, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop', categoryId: categories[0].id, stock: 200, rating: 4.5, reviewCount: 4521, featured: false },

    // Clothing
    { name: 'Classic Fit Cotton Dress Shirt', description: 'Premium 100% Egyptian cotton dress shirt with a classic fit. Features a spread collar, adjustable cuffs, and a wrinkle-resistant finish. Perfect for the office or formal occasions. Available in multiple colors.', price: 59.99, comparePrice: 79.99, image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop', categoryId: categories[1].id, stock: 150, rating: 4.2, reviewCount: 890, featured: false },
    { name: 'Athletic Performance Sneakers', description: 'Lightweight running shoes with responsive cushioning and breathable mesh upper. Engineered for performance with a durable rubber outsole and supportive heel counter. Ideal for running, training, and everyday wear.', price: 129.99, comparePrice: 159.99, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop', categoryId: categories[1].id, stock: 90, rating: 4.6, reviewCount: 2134, featured: true },
    { name: 'Premium Denim Jacket', description: 'Timeless denim jacket crafted from premium selvedge denim. Features a classic trucker silhouette with modern updates including stretch comfort and a soft interior lining. A wardrobe essential for any season.', price: 89.99, comparePrice: null, image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400&h=400&fit=crop', categoryId: categories[1].id, stock: 45, rating: 4.4, reviewCount: 678, featured: false },
    { name: 'Cashmere Blend Sweater', description: 'Luxuriously soft cashmere blend sweater with a relaxed fit. Features ribbed cuffs and hem, with a classic crew neckline. An elegant layering piece that transitions effortlessly from day to night.', price: 149.99, comparePrice: 189.99, image: 'https://images.unsplash.com/photo-1434389677669-e08b4cda3a0a?w=400&h=400&fit=crop', categoryId: categories[1].id, stock: 35, rating: 4.7, reviewCount: 423, featured: false },

    // Home & Kitchen
    { name: 'Smart Home Hub Pro', description: 'Central smart home controller with built-in voice assistant, touchscreen display, and support for thousands of smart devices. Manage your lights, thermostat, security cameras, and more from one elegant hub.', price: 199.99, comparePrice: 249.99, image: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=400&h=400&fit=crop', categoryId: categories[2].id, stock: 55, rating: 4.3, reviewCount: 1234, featured: true },
    { name: 'Premium Chef Knife Set', description: 'Professional 8-piece knife set with high-carbon stainless steel blades and ergonomic handles. Includes chef knife, bread knife, utility knife, paring knife, and more. Comes with a wooden block for storage.', price: 189.99, comparePrice: null, image: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=400&h=400&fit=crop', categoryId: categories[2].id, stock: 30, rating: 4.8, reviewCount: 987, featured: false },
    { name: 'Air Purifier HEPA H13', description: 'True HEPA H13 air purifier that captures 99.97% of airborne particles including dust, pollen, pet dander, and smoke. Covers up to 500 sq ft with whisper-quiet operation and a real-time air quality display.', price: 249.99, comparePrice: 299.99, image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop', categoryId: categories[2].id, stock: 40, rating: 4.6, reviewCount: 1876, featured: false },
    { name: 'Robot Vacuum Cleaner', description: 'Intelligent robot vacuum with LiDAR navigation, 5000Pa suction power, and auto-empty base. Maps your home for efficient cleaning, avoids obstacles, and supports both vacuuming and mopping. Control via app or voice.', price: 449.99, comparePrice: 599.99, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=400&fit=crop', categoryId: categories[2].id, stock: 25, rating: 4.5, reviewCount: 2341, featured: true },

    // Books
    { name: 'The Art of Clean Code', description: 'A comprehensive guide to writing elegant, maintainable, and efficient code. Packed with real-world examples, best practices, and practical advice from industry veterans. Essential reading for developers at every level.', price: 34.99, comparePrice: 44.99, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=400&fit=crop', categoryId: categories[3].id, stock: 300, rating: 4.7, reviewCount: 5621, featured: true },
    { name: 'Mindful Leadership', description: 'Transform your leadership style with mindfulness practices. Learn to make better decisions, build stronger teams, and create a positive work culture. Based on research from top business schools and corporate leaders.', price: 24.99, comparePrice: null, image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=400&fit=crop', categoryId: categories[3].id, stock: 250, rating: 4.4, reviewCount: 1890, featured: false },
    { name: 'Creative Design Thinking', description: 'Unlock your creative potential with design thinking methodologies. This interactive workbook guides you through the entire design process from empathy to prototyping. Includes case studies from leading design firms worldwide.', price: 29.99, comparePrice: 39.99, image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop', categoryId: categories[3].id, stock: 180, rating: 4.5, reviewCount: 1234, featured: false },

    // Sports & Outdoors
    { name: 'Carbon Fiber Road Bike', description: 'Lightweight carbon fiber road bike with Shimano 105 groupset, hydraulic disc brakes, and aero frame design. Weighs just 8.2kg for effortless climbing and sprinting. Ready for race day or weekend rides.', price: 2499.99, comparePrice: 2999.99, image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=400&h=400&fit=crop', categoryId: categories[4].id, stock: 8, rating: 4.9, reviewCount: 156, featured: true },
    { name: 'Yoga Mat Premium', description: 'Extra-thick 6mm yoga mat made from eco-friendly TPE material. Non-slip surface on both sides, alignment markings, and includes a carrying strap. Perfect for yoga, pilates, and floor exercises.', price: 49.99, comparePrice: 69.99, image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop', categoryId: categories[4].id, stock: 200, rating: 4.6, reviewCount: 3456, featured: false },
    { name: 'Insulated Water Bottle 32oz', description: 'Double-wall vacuum insulated stainless steel water bottle. Keeps drinks cold for 24 hours or hot for 12 hours. BPA-free, leak-proof lid, and fits most cup holders. Available in 12 colors.', price: 34.99, comparePrice: null, image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop', categoryId: categories[4].id, stock: 500, rating: 4.7, reviewCount: 8765, featured: false },

    // Beauty & Personal Care
    { name: 'Vitamin C Brightening Serum', description: 'Professional-grade 20% Vitamin C serum with hyaluronic acid and vitamin E. Brightens skin, reduces dark spots, and promotes collagen production. Dermatologist-tested, paraben-free, and suitable for all skin types.', price: 39.99, comparePrice: 54.99, image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop', categoryId: categories[5].id, stock: 300, rating: 4.5, reviewCount: 6543, featured: true },
    { name: 'Electric Toothbrush Premium', description: 'Sonic electric toothbrush with 5 brushing modes, smart timer, and pressure sensor. Includes 8 replacement brush heads and a travel case. Removes up to 10x more plaque than a manual toothbrush.', price: 89.99, comparePrice: 119.99, image: 'https://images.unsplash.com/photo-1559591937-abc1f1df8c0f?w=400&h=400&fit=crop', categoryId: categories[5].id, stock: 100, rating: 4.6, reviewCount: 2345, featured: false },
    { name: 'Hair Styling Kit Professional', description: 'Complete hair styling kit including a ceramic flat iron, curling wand, and blow dryer. Features ionic technology, adjustable heat settings, and dual voltage for international travel. Salon-quality results at home.', price: 149.99, comparePrice: 199.99, image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=400&fit=crop', categoryId: categories[5].id, stock: 60, rating: 4.4, reviewCount: 876, featured: false },
  ];

  const createdProducts = [];
  for (const product of products) {
    const p = await db.product.create({ data: product });
    createdProducts.push(p);
  }

  // Create a demo user
  const demoUser = await db.user.create({
    data: {
      email: 'demo@testshop.com',
      name: 'Demo User',
      password: hashPassword('demo123'),
      phone: '+1 (555) 123-4567',
      address: '123 Main Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102',
      country: 'US',
    },
  });

  // Add some items to the demo user's cart
  await db.cartItem.create({
    data: { userId: demoUser.id, productId: createdProducts[0].id, quantity: 1 },
  });
  await db.cartItem.create({
    data: { userId: demoUser.id, productId: createdProducts[2].id, quantity: 2 },
  });

  // Create a sample order for the demo user
  const sampleOrder = await db.order.create({
    data: {
      userId: demoUser.id,
      status: 'delivered',
      total: 1049.97,
      subtotal: 949.97,
      tax: 74.00,
      shipping: 26.00,
      shippingName: 'Demo User',
      shippingAddr: '123 Main Street',
      shippingCity: 'San Francisco',
      shippingState: 'CA',
      shippingZip: '94102',
      shippingCountry: 'US',
      paymentMethod: 'credit_card',
      paymentStatus: 'paid',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
  });

  await db.orderItem.create({
    data: {
      orderId: sampleOrder.id,
      productId: createdProducts[0].id,
      productName: createdProducts[0].name,
      productPrice: createdProducts[0].price,
      productImage: createdProducts[0].image,
      quantity: 1,
    },
  });
  await db.orderItem.create({
    data: {
      orderId: sampleOrder.id,
      productId: createdProducts[8].id,
      productName: createdProducts[8].name,
      productPrice: createdProducts[8].price,
      productImage: createdProducts[8].image,
      quantity: 3,
    },
  });

  // Create a second pending order
  const pendingOrder = await db.order.create({
    data: {
      userId: demoUser.id,
      status: 'shipped',
      total: 279.98,
      subtotal: 249.98,
      tax: 20.00,
      shipping: 10.00,
      shippingName: 'Demo User',
      shippingAddr: '123 Main Street',
      shippingCity: 'San Francisco',
      shippingState: 'CA',
      shippingZip: '94102',
      shippingCountry: 'US',
      paymentMethod: 'credit_card',
      paymentStatus: 'paid',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  await db.orderItem.create({
    data: {
      orderId: pendingOrder.id,
      productId: createdProducts[1].id,
      productName: createdProducts[1].name,
      productPrice: createdProducts[1].price,
      productImage: createdProducts[1].image,
      quantity: 1,
    },
  });

  console.log('Database seeded successfully!');
  console.log(`Created ${categories.length} categories`);
  console.log(`Created ${products.length} products`);
  console.log(`Demo user: demo@testshop.com / demo123`);
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });