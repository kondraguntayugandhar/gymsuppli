-- ==============================================================================
-- SUPABASE POSTGRESQL SEED SCRIPT FOR GYMSUPPLI
-- Complete Customer User Record & Order Details (Rahul Sharma)
-- ==============================================================================

-- 1. Insert Categories
INSERT INTO "Category" (id, name, slug, description, image) VALUES
('cat-creatine', 'Creatine', 'creatine', '100% Pure Micronized Creatine Monohydrate for strength, explosive power, and recovery.', '/images/creatine.jpg'),
('cat-fishoil', 'Fish Oil & Omega-3', 'fish-oil', 'High-potency EPA & DHA essential fatty acids for joint health and focus.', '/images/fish_oil.jpg'),
('cat-whey', 'Whey Protein', 'whey-protein', 'Ultra-filtered whey isolate & concentrate for fast muscle synthesis.', '/images/whey_isolate.jpg'),
('cat-pre', 'Pre-Workout', 'pre-workout', 'High-energy formulas with L-Citrulline, Beta-Alanine, and Caffeine.', '/images/preworkout_apple.jpg')
ON CONFLICT (id) DO NOTHING;

-- 2. Insert COMPLETE User Record: Rahul Sharma
INSERT INTO "User" (id, name, email, "passwordHash", phone, role, "emailVerified", "createdAt", "updatedAt") VALUES
('usr-rahul-001', 'Rahul Sharma', 'rahul.sharma@example.com', '$2b$10$e.password123hash', '+91 98765 43210', 'CUSTOMER', true, NOW(), NOW()),
('usr-admin-001', 'Yugandhar Admin', 'yugandhar@gymsuppli.com', '$2b$10$AdminPasswordHash2026', '+91 90000 00000', 'ADMIN', true, NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- 3. Insert Address for Rahul Sharma
INSERT INTO "Address" (id, "userId", "fullName", phone, line1, line2, city, state, country, "postalCode", "isDefault") VALUES
('addr-rahul-001', 'usr-rahul-001', 'Rahul Sharma', '+91 98765 43210', 'Flat 402, Highrise Heights, Bandra West', 'Near Linking Road', 'Mumbai', 'Maharashtra', 'India', '400050', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Insert Products
INSERT INTO "Product" (id, name, slug, tagline, description, ingredients, "categoryId", "basePrice", "discountPrice", rating, "reviewCount", badge, status, "createdAt") VALUES
('prod-creatine', 'Pure Micronized Creatine Monohydrate', 'pure-micronized-creatine-monohydrate', 'Ultra-Pure 200 Mesh Powder for Strength', 'HPLC-tested 200 mesh powder.', '["100% Pure Micronized Creatine"]', 'cat-creatine', 1499, 1199, 4.9, 342, 'Best Seller', 'ACTIVE', NOW()),
('prod-fishoil', 'Triple Strength Omega-3 Fish Oil', 'triple-strength-omega-3-fish-oil', '1,500mg EPA & DHA per Serving', 'Molecularly distilled wild fish oil.', '["Wild Fish Oil Concentrate"]', 'cat-fishoil', 1499, 1199, 4.8, 215, 'Top Rated', 'ACTIVE', NOW()),
('prod-whey', 'Iso-Clean 100% Whey Isolate', 'iso-clean-100-percent-whey-isolate', '27g Protein, 0g Sugar', 'Cross-flow microfiltered whey isolate.', '["Whey Protein Isolate"]', 'cat-whey', 4299, 3499, 4.9, 489, 'Best Seller', 'ACTIVE', NOW())
ON CONFLICT (id) DO NOTHING;

-- 5. Insert Orders for Rahul Sharma (in INR)
INSERT INTO "Order" (id, "orderNumber", "userId", "customerName", "customerEmail", "customerPhone", "shippingLine1", "shippingCity", "shippingState", "shippingPostalCode", "shippingCountry", status, "paymentStatus", "paymentMethod", subtotal, "taxAmount", "shippingFee", "discountAmount", "totalAmount", "createdAt") VALUES
('ord-894120', 'GS-894120', 'usr-rahul-001', 'Rahul Sharma', 'rahul.sharma@example.com', '+91 98765 43210', 'Flat 402, Highrise Heights, Bandra West', 'Mumbai', 'Maharashtra', '400050', 'India', 'DELIVERED', 'PAID', 'Razorpay UPI', 3198, 160, 0, 0, 3198, NOW()),
('ord-731952', 'GS-731952', 'usr-rahul-001', 'Rahul Sharma', 'rahul.sharma@example.com', '+91 98765 43210', 'Flat 402, Highrise Heights, Bandra West', 'Mumbai', 'Maharashtra', '400050', 'India', 'SHIPPED', 'PAID', 'Razorpay Card', 3499, 175, 0, 0, 3499, NOW())
ON CONFLICT (id) DO NOTHING;

-- 6. Insert Order Items
INSERT INTO "OrderItem" (id, "orderId", "productId", "productName", "variantLabel", price, quantity) VALUES
('item-894120-1', 'ord-894120', 'prod-creatine', 'Pure Micronized Creatine Monohydrate', '500g / Unflavoured', 1999, 1),
('item-894120-2', 'ord-894120', 'prod-fishoil', 'Triple Strength Omega-3 Fish Oil', '60 Softgels', 1199, 1),
('item-731952-1', 'ord-731952', 'prod-whey', 'Iso-Clean 100% Whey Isolate', '1kg / Rich Chocolate Fudge', 3499, 1)
ON CONFLICT (id) DO NOTHING;

-- 7. Insert Verified Customer Review
INSERT INTO "Review" (id, "productId", "userId", "userName", rating, title, comment, "verifiedPurchase", "createdAt") VALUES
('rev-rahul-001', 'prod-creatine', 'usr-rahul-001', 'Rahul Sharma', 5, 'Best Creatine Monohydrate in India!', 'Dissolves instantly in water without stomach bloating. Bench press increased by 5kg in 2 weeks!', true, NOW())
ON CONFLICT (id) DO NOTHING;
