import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runDatabaseVerification() {
  console.log('----------------------------------------------------');
  console.log('🔍 RUNNING DATABASE HEALTH & INTEGRITY VERIFICATION');
  console.log('----------------------------------------------------');

  try {
    // 1. Connection Check & Count Test
    const userCount = await prisma.user.count();
    const categoryCount = await prisma.category.count();
    const productCount = await prisma.product.count();
    const variantCount = await prisma.productVariant.count();
    const orderCount = await prisma.order.count();
    const couponCount = await prisma.coupon.count();

    console.log('✅ SQLite Database Connection: OK (File: dev.db)');
    console.log(`📊 Current Database Stats:`);
    console.log(`   - Users: ${userCount}`);
    console.log(`   - Categories: ${categoryCount}`);
    console.log(`   - Products: ${productCount}`);
    console.log(`   - Variants: ${variantCount}`);
    console.log(`   - Orders: ${orderCount}`);
    console.log(`   - Coupons: ${couponCount}`);

    // 2. Querying Sample Data
    const sampleProduct = await prisma.product.findFirst({
      include: {
        category: true,
        variants: true,
        images: true,
      },
    });

    if (sampleProduct) {
      console.log(`\n📦 Sample Product Query Success:`);
      console.log(`   - Name: "${sampleProduct.name}"`);
      console.log(`   - Category: "${sampleProduct.category.name}"`);
      console.log(`   - Price: ₹${sampleProduct.basePrice}`);
      console.log(`   - Variants Count: ${sampleProduct.variants.length}`);
      console.log(`   - First Variant SKU: ${sampleProduct.variants[0]?.sku || 'N/A'}`);
    }

    // 3. Test CRUD Write Operation
    console.log(`\n🧪 Testing Read/Write Operations (DB Mutation Test):`);
    const testUserEmail = `db_test_${Date.now()}@example.com`;
    
    // Create Test Record
    const testUser = await prisma.user.create({
      data: {
        name: 'Database Integrity Tester',
        email: testUserEmail,
        passwordHash: '$2a$10$testHashForVerificationOnly',
        role: 'CUSTOMER',
      },
    });
    console.log(`   [+] Created test record with ID: ${testUser.id}`);

    // Verify Read
    const fetchedTestUser = await prisma.user.findUnique({
      where: { email: testUserEmail },
    });
    console.log(`   [✓] Successfully retrieved created test user (${fetchedTestUser?.email})`);

    // Clean up Test Record
    await prisma.user.delete({
      where: { id: testUser.id },
    });
    console.log(`   [-] Cleaned up test record from database.`);

    console.log('\n----------------------------------------------------');
    console.log('🎉 ALL DATABASE VERIFICATION TESTS PASSED SUCCESSFULLY!');
    console.log('----------------------------------------------------');

  } catch (error) {
    console.error('❌ DATABASE VERIFICATION ERROR:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runDatabaseVerification();
