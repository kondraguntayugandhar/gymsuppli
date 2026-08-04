-- ==============================================================================
-- SUPABASE POSTGRESQL COMPLETE CLEAN SETUP SCRIPT
-- Drops old existing tables and creates fresh schema + complete customer data
-- Copy and paste this whole script into your Supabase SQL Editor and click RUN!
-- ==============================================================================

-- 0. Drop existing tables if they exist
DROP TABLE IF EXISTS "Review" CASCADE;
DROP TABLE IF EXISTS "OrderItem" CASCADE;
DROP TABLE IF EXISTS "Order" CASCADE;
DROP TABLE IF EXISTS "CartItem" CASCADE;
DROP TABLE IF EXISTS "ProductImage" CASCADE;
DROP TABLE IF EXISTS "ProductVariant" CASCADE;
DROP TABLE IF EXISTS "Product" CASCADE;
DROP TABLE IF EXISTS "Category" CASCADE;
DROP TABLE IF EXISTS "Address" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;
DROP TABLE IF EXISTS "Coupon" CASCADE;

-- 1. Create User Table
CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT UNIQUE NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "phone" TEXT,
  "role" TEXT NOT NULL DEFAULT 'CUSTOMER',
  "emailVerified" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Address Table
CREATE TABLE "Address" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "fullName" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "line1" TEXT NOT NULL,
  "line2" TEXT,
  "city" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "country" TEXT NOT NULL DEFAULT 'India',
  "postalCode" TEXT NOT NULL,
  "isDefault" BOOLEAN NOT NULL DEFAULT false
);

-- 3. Create Category Table
CREATE TABLE "Category" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "slug" TEXT UNIQUE NOT NULL,
  "description" TEXT NOT NULL,
  "image" TEXT NOT NULL
);

-- 4. Create Product Table
CREATE TABLE "Product" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "slug" TEXT UNIQUE NOT NULL,
  "tagline" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "ingredients" TEXT NOT NULL,
  "categoryId" TEXT NOT NULL REFERENCES "Category"("id"),
  "basePrice" DOUBLE PRECISION NOT NULL,
  "discountPrice" DOUBLE PRECISION,
  "rating" DOUBLE PRECISION NOT NULL DEFAULT 4.9,
  "reviewCount" INTEGER NOT NULL DEFAULT 0,
  "badge" TEXT,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Create ProductVariant Table
CREATE TABLE "ProductVariant" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "weight" TEXT NOT NULL,
  "flavour" TEXT NOT NULL,
  "sku" TEXT UNIQUE NOT NULL,
  "price" DOUBLE PRECISION NOT NULL,
  "discountPrice" DOUBLE PRECISION,
  "stock" INTEGER NOT NULL DEFAULT 50
);

-- 6. Create ProductImage Table
CREATE TABLE "ProductImage" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "url" TEXT NOT NULL,
  "alt" TEXT NOT NULL DEFAULT '',
  "sortOrder" INTEGER NOT NULL DEFAULT 1
);

-- 7. Create CartItem Table
CREATE TABLE "CartItem" (
  "id" TEXT PRIMARY KEY,
  "sessionId" TEXT NOT NULL,
  "variantId" TEXT NOT NULL REFERENCES "ProductVariant"("id") ON DELETE CASCADE,
  "quantity" INTEGER NOT NULL DEFAULT 1
);

-- 8. Create Order Table
CREATE TABLE "Order" (
  "id" TEXT PRIMARY KEY,
  "orderNumber" TEXT UNIQUE NOT NULL,
  "userId" TEXT REFERENCES "User"("id"),
  "customerName" TEXT,
  "customerEmail" TEXT,
  "customerPhone" TEXT,
  "status" TEXT NOT NULL DEFAULT 'PROCESSING',
  "paymentStatus" TEXT NOT NULL DEFAULT 'PAID',
  "paymentMethod" TEXT NOT NULL DEFAULT 'RAZORPAY',
  "subtotal" DOUBLE PRECISION NOT NULL,
  "taxAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "shippingFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "discountAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "totalAmount" DOUBLE PRECISION NOT NULL,
  "shippingLine1" TEXT,
  "shippingCity" TEXT,
  "shippingState" TEXT,
  "shippingPostalCode" TEXT,
  "shippingCountry" TEXT DEFAULT 'India',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. Create OrderItem Table
CREATE TABLE "OrderItem" (
  "id" TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE,
  "productId" TEXT,
  "productName" TEXT NOT NULL,
  "variantLabel" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "price" DOUBLE PRECISION NOT NULL,
  "variantId" TEXT REFERENCES "ProductVariant"("id")
);

-- 10. Create Coupon Table
CREATE TABLE "Coupon" (
  "id" TEXT PRIMARY KEY,
  "code" TEXT UNIQUE NOT NULL,
  "type" TEXT NOT NULL,
  "value" DOUBLE PRECISION NOT NULL,
  "minSpend" DOUBLE PRECISION,
  "usageLimit" INTEGER NOT NULL DEFAULT 500,
  "usedCount" INTEGER NOT NULL DEFAULT 0
);

-- 11. Create Review Table
CREATE TABLE "Review" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "userId" TEXT REFERENCES "User"("id"),
  "userName" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "comment" TEXT NOT NULL,
  "verifiedPurchase" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- POPULATE DATA (CATEGORIES, PRODUCTS, USER & ORDERS)
-- ==============================================================================

-- 1. Insert Categories
INSERT INTO "Category" (id, name, slug, description, image) VALUES
('cat-creatine', 'Creatine', 'creatine', '100% Pure Micronized Creatine Monohydrate for strength, explosive power, and recovery.', '/images/creatine.jpg'),
('cat-fishoil', 'Fish Oil & Omega-3', 'fish-oil', 'High-potency EPA & DHA essential fatty acids for joint health and focus.', '/images/fish_oil.jpg'),
('cat-whey', 'Whey Protein', 'whey-protein', 'Ultra-filtered whey isolate & concentrate for fast muscle synthesis.', '/images/whey_isolate.jpg'),
('cat-pre', 'Pre-Workout', 'pre-workout', 'High-energy formulas with L-Citrulline, Beta-Alanine, and Caffeine.', '/images/preworkout_apple.jpg');

-- 2. Insert COMPLETE User Record: Rahul Sharma
INSERT INTO "User" (id, name, email, "passwordHash", phone, role, "emailVerified", "createdAt", "updatedAt") VALUES
('usr-rahul-001', 'Rahul Sharma', 'rahul.sharma@example.com', '$2b$10$e.password123hash', '+91 98765 43210', 'CUSTOMER', true, NOW(), NOW()),
('usr-admin-001', 'Yugandhar Admin', 'yugandhar@gymsuppli.com', '$2b$10$AdminPasswordHash2026', '+91 90000 00000', 'ADMIN', true, NOW(), NOW());

-- 3. Insert Address for Rahul Sharma
INSERT INTO "Address" (id, "userId", "fullName", phone, line1, line2, city, state, country, "postalCode", "isDefault") VALUES
('addr-rahul-001', 'usr-rahul-001', 'Rahul Sharma', '+91 98765 43210', 'Flat 402, Highrise Heights, Bandra West', 'Near Linking Road', 'Mumbai', 'Maharashtra', 'India', '400050', true);

-- 4. Insert Products
INSERT INTO "Product" (id, name, slug, tagline, description, ingredients, "categoryId", "basePrice", "discountPrice", rating, "reviewCount", badge, status, "createdAt") VALUES
('prod-creatine', 'Pure Micronized Creatine Monohydrate', 'pure-micronized-creatine-monohydrate', 'Ultra-Pure 200 Mesh Powder for Strength', 'HPLC-tested 200 mesh powder.', '["100% Pure Micronized Creatine"]', 'cat-creatine', 1499, 1199, 4.9, 342, 'Best Seller', 'ACTIVE', NOW()),
('prod-fishoil', 'Triple Strength Omega-3 Fish Oil', 'triple-strength-omega-3-fish-oil', '1,500mg EPA & DHA per Serving', 'Molecularly distilled wild fish oil.', '["Wild Fish Oil Concentrate"]', 'cat-fishoil', 1499, 1199, 4.8, 215, 'Top Rated', 'ACTIVE', NOW()),
('prod-whey', 'Iso-Clean 100% Whey Isolate', 'iso-clean-100-percent-whey-isolate', '27g Protein, 0g Sugar', 'Cross-flow microfiltered whey isolate.', '["Whey Protein Isolate"]', 'cat-whey', 4299, 3499, 4.9, 489, 'Best Seller', 'ACTIVE', NOW());

-- 5. Insert Orders for Rahul Sharma (in INR)
INSERT INTO "Order" (id, "orderNumber", "userId", "customerName", "customerEmail", "customerPhone", "shippingLine1", "shippingCity", "shippingState", "shippingPostalCode", "shippingCountry", status, "paymentStatus", "paymentMethod", subtotal, "taxAmount", "shippingFee", "discountAmount", "totalAmount", "createdAt") VALUES
('ord-894120', 'GS-894120', 'usr-rahul-001', 'Rahul Sharma', 'rahul.sharma@example.com', '+91 98765 43210', 'Flat 402, Highrise Heights, Bandra West', 'Mumbai', 'Maharashtra', '400050', 'India', 'DELIVERED', 'PAID', 'Razorpay UPI', 3198, 160, 0, 0, 3198, NOW()),
('ord-731952', 'GS-731952', 'usr-rahul-001', 'Rahul Sharma', 'rahul.sharma@example.com', '+91 98765 43210', 'Flat 402, Highrise Heights, Bandra West', 'Mumbai', 'Maharashtra', '400050', 'India', 'SHIPPED', 'PAID', 'Razorpay Card', 3499, 175, 0, 0, 3499, NOW());

-- 6. Insert Order Items
INSERT INTO "OrderItem" (id, "orderId", "productId", "productName", "variantLabel", price, quantity) VALUES
('item-894120-1', 'ord-894120', 'prod-creatine', 'Pure Micronized Creatine Monohydrate', '500g / Unflavoured', 1999, 1),
('item-894120-2', 'ord-894120', 'prod-fishoil', 'Triple Strength Omega-3 Fish Oil', '60 Softgels', 1199, 1),
('item-731952-1', 'ord-731952', 'prod-whey', 'Iso-Clean 100% Whey Isolate', '1kg / Rich Chocolate Fudge', 3499, 1);

-- 7. Insert Verified Customer Review
INSERT INTO "Review" (id, "productId", "userId", "userName", rating, title, comment, "verifiedPurchase", "createdAt") VALUES
('rev-rahul-001', 'prod-creatine', 'usr-rahul-001', 'Rahul Sharma', 5, 'Best Creatine Monohydrate in India!', 'Dissolves instantly in water without stomach bloating. Bench press increased by 5kg in 2 weeks!', true, NOW());
