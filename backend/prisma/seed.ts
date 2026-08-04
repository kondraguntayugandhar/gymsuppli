import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- SEEDING BACKEND DATABASE ---');

  // Clear existing records
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Categories
  const catCreatine = await prisma.category.create({
    data: {
      name: 'Creatine',
      slug: 'creatine',
      description: '100% Pure Micronized Creatine Monohydrate for strength, explosive power, and muscle recovery.',
      image: 'https://images.unsplash.com/photo-1593095940071-0226332f3586?auto=format&fit=crop&w=800&q=80',
    },
  });

  const catFishOil = await prisma.category.create({
    data: {
      name: 'Fish Oil & Omega-3',
      slug: 'fish-oil',
      description: 'High-potency EPA & DHA essential fatty acids for joint health, cardiovascular wellness, and cognitive focus.',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
    },
  });

  const catWhey = await prisma.category.create({
    data: {
      name: 'Whey Protein',
      slug: 'whey-protein',
      description: 'Ultra-filtered whey isolate & concentrate for fast muscle synthesis and lean muscle mass growth.',
      image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80',
    },
  });

  const catPre = await prisma.category.create({
    data: {
      name: 'Pre-Workout',
      slug: 'pre-workout',
      description: 'High-energy formulas with L-Citrulline, Beta-Alanine, and Caffeine for razor-sharp focus and intense pumps.',
      image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    },
  });

  // 2. Create Products with Variants & Images
  // Product 1: Creatine
  const prodCreatine = await prisma.product.create({
    data: {
      name: 'Pure Micronized Creatine Monohydrate',
      slug: 'pure-micronized-creatine-monohydrate',
      tagline: 'Ultra-Pure 200 Mesh Powder for Maximum Strength & Explosive Power',
      description: 'Our Pure Micronized Creatine Monohydrate is HPLC-tested, ultra-fine 200 mesh powder designed for fast absorption without stomach bloating. Creatine saturates muscle phosphocreatine stores to accelerate ATP synthesis during heavy lifting.',
      ingredients: JSON.stringify([
        '100% Pure Micronized Creatine Monohydrate (Creapure® Grade)',
        'Natural & Artificial Flavours',
        'Sucralose',
      ]),
      categoryId: catCreatine.id,
      basePrice: 29.99,
      discountPrice: 24.99,
      rating: 4.9,
      reviewCount: 342,
      badge: 'Best Seller',
      status: 'ACTIVE',
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1593095940071-0226332f3586?auto=format&fit=crop&w=800&q=80', alt: 'Creatine Tub', sortOrder: 1 },
          { url: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80', alt: 'Scoop', sortOrder: 2 },
        ],
      },
      variants: {
        create: [
          { weight: '250g (50 Servings)', flavour: 'Unflavoured', sku: 'CRM-250-UNF', price: 24.99, discountPrice: 19.99, stock: 45 },
          { weight: '250g (50 Servings)', flavour: 'Fruit Punch', sku: 'CRM-250-FP', price: 26.99, discountPrice: 21.99, stock: 30 },
          { weight: '250g (50 Servings)', flavour: 'Blue Raspberry', sku: 'CRM-250-BR', price: 26.99, discountPrice: 21.99, stock: 20 },
          { weight: '500g (100 Servings)', flavour: 'Unflavoured', sku: 'CRM-500-UNF', price: 39.99, discountPrice: 34.99, stock: 60 },
          { weight: '1kg (200 Servings)', flavour: 'Unflavoured', sku: 'CRM-1000-UNF', price: 69.99, discountPrice: 59.99, stock: 50 },
        ],
      },
    },
  });

  // Product 2: Fish Oil
  const prodFishOil = await prisma.product.create({
    data: {
      name: 'Triple Strength Omega-3 Fish Oil',
      slug: 'triple-strength-omega-3-fish-oil',
      tagline: '1,500mg EPA & DHA per Serving with Molecular Distillation & Zero Burps',
      description: 'Formulated from wild-caught, cold-water pelagic fish, our Triple Strength Omega-3 Fish Oil delivers concentrated EPA (900mg) and DHA (600mg) per daily serving.',
      ingredients: JSON.stringify([
        'Molecularly Distilled Wild Fish Oil Concentrate',
        'Softgel Capsule (Gelatin, Glycerin, Purified Water)',
        'Natural Lemon Oil',
        'Mixed Tocopherols',
      ]),
      categoryId: catFishOil.id,
      basePrice: 34.99,
      discountPrice: 28.99,
      rating: 4.8,
      reviewCount: 215,
      badge: 'Top Rated',
      status: 'ACTIVE',
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80', alt: 'Fish Oil Softgels', sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { weight: '60 Softgels (30 Days)', flavour: 'Natural Lemon', sku: 'FSH-60-LEM', price: 28.99, discountPrice: 24.99, stock: 80 },
          { weight: '120 Softgels (60 Days)', flavour: 'Natural Lemon', sku: 'FSH-120-LEM', price: 49.99, discountPrice: 42.99, stock: 110 },
          { weight: '240 Softgels (120 Days)', flavour: 'Natural Lemon', sku: 'FSH-240-LEM', price: 84.99, discountPrice: 72.99, stock: 35 },
        ],
      },
    },
  });

  // Product 3: Whey Isolate
  await prisma.product.create({
    data: {
      name: 'Iso-Clean 100% Whey Isolate',
      slug: 'iso-clean-100-whey-isolate',
      tagline: '27g Protein, 0g Sugar, Lactose-Free Hydrolyzed Whey Isolate',
      description: 'Iso-Clean delivers 27g of pure cross-flow microfiltered whey isolate per scoop with zero sugar and digestive enzymes (DigeZyme®).',
      ingredients: JSON.stringify([
        'Cross-Flow Microfiltered Whey Protein Isolate',
        'Cocoa Powder',
        'Natural & Artificial Flavors',
        'DigeZyme® Multi-Enzyme Complex',
      ]),
      categoryId: catWhey.id,
      basePrice: 64.99,
      discountPrice: 54.99,
      rating: 4.9,
      reviewCount: 489,
      badge: 'Best Seller',
      status: 'ACTIVE',
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80', alt: 'Whey Isolate Tub', sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { weight: '1kg / 2.2 lbs (32 Servings)', flavour: 'Rich Chocolate Fudge', sku: 'WISO-1K-CHOC', price: 54.99, discountPrice: 49.99, stock: 55 },
          { weight: '1kg / 2.2 lbs (32 Servings)', flavour: 'Gourmet Vanilla Bean', sku: 'WISO-1K-VAN', price: 54.99, discountPrice: 49.99, stock: 40 },
          { weight: '2.27kg / 5 lbs (73 Servings)', flavour: 'Rich Chocolate Fudge', sku: 'WISO-5L-CHOC', price: 99.99, discountPrice: 89.99, stock: 70 },
        ],
      },
    },
  });

  // 3. Create Coupons
  await prisma.coupon.createMany({
    data: [
      { code: 'BUILD15', type: 'PERCENT', value: 15, minSpend: 40, usageLimit: 500 },
      { code: 'CREATINE10', type: 'FIXED', value: 10, minSpend: 30, usageLimit: 200 },
      { code: 'WELCOME20', type: 'PERCENT', value: 20, minSpend: 50, usageLimit: 1000 },
    ],
  });

  // 4. Create Demo User
  const hashedPassword = await bcrypt.hash('password123', 10);
  const demoUser = await prisma.user.create({
    data: {
      name: 'John Athlete',
      email: 'john.athlete@example.com',
      passwordHash: hashedPassword,
      phone: '+1 (555) 234-5678',
      role: 'CUSTOMER',
      emailVerified: true,
      addresses: {
        create: [
          {
            fullName: 'John Athlete',
            phone: '+1 (555) 234-5678',
            line1: '742 Evergreen Terrace',
            line2: 'Suite 4B',
            city: 'Springfield',
            state: 'IL',
            country: 'USA',
            postalCode: '62701',
            isDefault: true,
          },
        ],
      },
    },
  });

  // 5. Create Reviews
  await prisma.review.create({
    data: {
      productId: prodCreatine.id,
      userId: demoUser.id,
      userName: 'Alex M.',
      rating: 5,
      title: 'Best Creatine I have ever used. Period.',
      comment: 'Dissolves instantly in water without any gritty texture. I noticed a visible pump and increased strength on my bench press within 10 days of loading!',
      verifiedPurchase: true,
    },
  });

  await prisma.review.create({
    data: {
      productId: prodFishOil.id,
      userId: demoUser.id,
      userName: 'Sarah P.',
      rating: 5,
      title: 'Zero fishy burps, high EPA!',
      comment: 'I take 2 softgels every morning with breakfast. Joint stiffness in my knees after heavy squat days is completely gone.',
      verifiedPurchase: true,
    },
  });

  console.log('✔ Backend Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
