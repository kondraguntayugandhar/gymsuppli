import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- SEEDING BACKEND DATABASE WITH COMPLETE USER & ORDER DETAILS ---');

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
      image: '/images/creatine.jpg',
    },
  });

  const catFishOil = await prisma.category.create({
    data: {
      name: 'Fish Oil & Omega-3',
      slug: 'fish-oil',
      description: 'High-potency EPA & DHA essential fatty acids for joint health, cardiovascular wellness, and cognitive focus.',
      image: '/images/fish_oil.jpg',
    },
  });

  const catWhey = await prisma.category.create({
    data: {
      name: 'Whey Protein',
      slug: 'whey-protein',
      description: 'Ultra-filtered whey isolate & concentrate for fast muscle synthesis and lean muscle mass growth.',
      image: '/images/whey_isolate.jpg',
    },
  });

  const catPre = await prisma.category.create({
    data: {
      name: 'Pre-Workout',
      slug: 'pre-workout',
      description: 'High-energy formulas with L-Citrulline, Beta-Alanine, and Caffeine for razor-sharp focus and intense pumps.',
      image: '/images/preworkout_apple.jpg',
    },
  });

  // 2. Create Products with Variants & Images
  const prodCreatine = await prisma.product.create({
    data: {
      name: 'Pure Micronized Creatine Monohydrate',
      slug: 'pure-micronized-creatine-monohydrate',
      tagline: 'Ultra-Pure 200 Mesh Powder for Maximum Strength & Explosive Power',
      description: 'Our Pure Micronized Creatine Monohydrate is HPLC-tested, ultra-fine 200 mesh powder designed for fast absorption without stomach bloating.',
      ingredients: JSON.stringify([
        '100% Pure Micronized Creatine Monohydrate (Creapure® Grade)',
        'Natural & Artificial Flavours',
        'Sucralose',
      ]),
      categoryId: catCreatine.id,
      basePrice: 1499,
      discountPrice: 1199,
      rating: 4.9,
      reviewCount: 342,
      badge: 'Best Seller',
      status: 'ACTIVE',
      images: {
        create: [
          { url: '/images/creatine.jpg', alt: 'Creatine Tub', sortOrder: 1 },
          { url: '/images/creatine_fruit_punch.jpg', alt: 'Fruit Punch', sortOrder: 2 },
          { url: '/images/creatine_blue_rasp.jpg', alt: 'Blue Raspberry', sortOrder: 3 },
        ],
      },
      variants: {
        create: [
          { weight: '250g (50 Servings)', flavour: 'Unflavoured', sku: 'CRM-250-UNF', price: 1499, discountPrice: 1199, stock: 45 },
          { weight: '250g (50 Servings)', flavour: 'Fruit Punch', sku: 'CRM-250-FP', price: 1599, discountPrice: 1299, stock: 30 },
          { weight: '250g (50 Servings)', flavour: 'Blue Raspberry', sku: 'CRM-250-BR', price: 1599, discountPrice: 1299, stock: 20 },
          { weight: '500g (100 Servings)', flavour: 'Unflavoured', sku: 'CRM-500-UNF', price: 2499, discountPrice: 1999, stock: 60 },
          { weight: '1kg (200 Servings)', flavour: 'Unflavoured', sku: 'CRM-1000-UNF', price: 4499, discountPrice: 3799, stock: 50 },
        ],
      },
    },
  });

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
      ]),
      categoryId: catFishOil.id,
      basePrice: 1499,
      discountPrice: 1199,
      rating: 4.8,
      reviewCount: 215,
      badge: 'Top Rated',
      status: 'ACTIVE',
      images: {
        create: [
          { url: '/images/fish_oil.jpg', alt: 'Fish Oil Softgels', sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { weight: '60 Softgels (30 Days)', flavour: 'Natural Lemon', sku: 'FSH-60-LEM', price: 1499, discountPrice: 1199, stock: 80 },
          { weight: '120 Softgels (60 Days)', flavour: 'Natural Lemon', sku: 'FSH-120-LEM', price: 2699, discountPrice: 2199, stock: 110 },
        ],
      },
    },
  });

  const prodWhey = await prisma.product.create({
    data: {
      name: 'Iso-Clean 100% Whey Isolate',
      slug: 'iso-clean-100-percent-whey-isolate',
      tagline: '27g Protein, 0g Sugar, Lactose-Free Hydrolyzed Whey Isolate',
      description: 'Iso-Clean delivers 27g of pure cross-flow microfiltered whey isolate per scoop with zero sugar and digestive enzymes (DigeZyme®).',
      ingredients: JSON.stringify([
        'Cross-Flow Microfiltered Whey Protein Isolate',
        'Cocoa Powder',
        'Natural & Artificial Flavors',
        'DigeZyme® Multi-Enzyme Complex',
      ]),
      categoryId: catWhey.id,
      basePrice: 4299,
      discountPrice: 3499,
      rating: 4.9,
      reviewCount: 489,
      badge: 'Best Seller',
      status: 'ACTIVE',
      images: {
        create: [
          { url: '/images/whey_isolate.jpg', alt: 'Whey Isolate Tub', sortOrder: 1 },
          { url: '/images/whey_chocolate.jpg', alt: 'Chocolate', sortOrder: 2 },
          { url: '/images/whey_vanilla.jpg', alt: 'Vanilla', sortOrder: 3 },
        ],
      },
      variants: {
        create: [
          { weight: '1kg / 2.2 lbs (32 Servings)', flavour: 'Rich Chocolate Fudge', sku: 'WISO-1K-CHOC', price: 4299, discountPrice: 3499, stock: 55 },
          { weight: '1kg / 2.2 lbs (32 Servings)', flavour: 'Gourmet Vanilla Bean', sku: 'WISO-1K-VAN', price: 4299, discountPrice: 3499, stock: 40 },
          { weight: '2.27kg / 5 lbs (73 Servings)', flavour: 'Rich Chocolate Fudge', sku: 'WISO-5L-CHOC', price: 7999, discountPrice: 6999, stock: 70 },
        ],
      },
    },
  });

  // 3. Create Coupons
  await prisma.coupon.createMany({
    data: [
      { code: 'BUILD15', type: 'PERCENT', value: 15, minSpend: 999, usageLimit: 500 },
      { code: 'CREATINE10', type: 'FIXED', value: 100, minSpend: 999, usageLimit: 200 },
      { code: 'WELCOME20', type: 'PERCENT', value: 20, minSpend: 1499, usageLimit: 1000 },
    ],
  });

  // 4. Create COMPLETE User Record: Rahul Sharma
  const hashedPassword = await bcrypt.hash('password123', 10);
  const completeCustomer = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'rahul.sharma@example.com',
      passwordHash: hashedPassword,
      phone: '+91 98765 43210',
      role: 'CUSTOMER',
      emailVerified: true,
      addresses: {
        create: [
          {
            fullName: 'Rahul Sharma',
            phone: '+91 98765 43210',
            line1: 'Flat 402, Highrise Heights, Bandra West',
            line2: 'Near Linking Road',
            city: 'Mumbai',
            state: 'Maharashtra',
            country: 'India',
            postalCode: '400050',
            isDefault: true,
          },
        ],
      },
    },
  });

  // Create Orders for Rahul Sharma
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'GS-894120',
      userId: completeCustomer.id,
      customerName: completeCustomer.name,
      customerEmail: completeCustomer.email,
      customerPhone: completeCustomer.phone!,
      shippingLine1: 'Flat 402, Highrise Heights, Bandra West',
      shippingCity: 'Mumbai',
      shippingState: 'Maharashtra',
      shippingPostalCode: '400050',
      shippingCountry: 'India',
      status: 'DELIVERED',
      paymentStatus: 'PAID',
      paymentMethod: 'Razorpay UPI',
      subtotal: 3198,
      taxAmount: 160,
      shippingFee: 0,
      discountAmount: 0,
      totalAmount: 3198,
      items: {
        create: [
          {
            productId: prodCreatine.id,
            productName: prodCreatine.name,
            variantLabel: '500g / Unflavoured',
            price: 1999,
            quantity: 1,
          },
          {
            productId: prodFishOil.id,
            productName: prodFishOil.name,
            variantLabel: '60 Softgels',
            price: 1199,
            quantity: 1,
          },
        ],
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'GS-731952',
      userId: completeCustomer.id,
      customerName: completeCustomer.name,
      customerEmail: completeCustomer.email,
      customerPhone: completeCustomer.phone!,
      shippingLine1: 'Flat 402, Highrise Heights, Bandra West',
      shippingCity: 'Mumbai',
      shippingState: 'Maharashtra',
      shippingPostalCode: '400050',
      shippingCountry: 'India',
      status: 'SHIPPED',
      paymentStatus: 'PAID',
      paymentMethod: 'Razorpay Card',
      subtotal: 3499,
      taxAmount: 175,
      shippingFee: 0,
      discountAmount: 0,
      totalAmount: 3499,
      items: {
        create: [
          {
            productId: prodWhey.id,
            productName: prodWhey.name,
            variantLabel: '1kg / Rich Chocolate Fudge',
            price: 3499,
            quantity: 1,
          },
        ],
      },
    },
  });

  // 5. Create Reviews by Rahul Sharma
  await prisma.review.create({
    data: {
      productId: prodCreatine.id,
      userId: completeCustomer.id,
      userName: completeCustomer.name,
      rating: 5,
      title: 'Best Creatine Monohydrate in India!',
      comment: 'Dissolves instantly in water without any stomach bloating. Bench press increased by 5kg in just 2 weeks of loading!',
      verifiedPurchase: true,
    },
  });

  console.log('✔ Complete Customer User Record (Rahul Sharma) & Order History seeded successfully into SQLite Database!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
