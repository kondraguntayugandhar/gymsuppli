const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();

const dbPath = path.join(__dirname, 'gymsuppli.db');
const db = new Database(dbPath);

// Enable Foreign Keys & Write-Ahead Logging for concurrency safety
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      description TEXT NOT NULL,
      base_image TEXT NOT NULL,
      is_featured INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS attributes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS product_attributes (
      product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
      attribute_id INTEGER REFERENCES attributes(id) ON DELETE CASCADE,
      PRIMARY KEY (product_id, attribute_id)
    );

    CREATE TABLE IF NOT EXISTS variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
      attribute_values TEXT NOT NULL,
      price REAL NOT NULL,
      stock INTEGER NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      image TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_uid TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      pincode TEXT NOT NULL,
      status TEXT DEFAULT 'Placed',
      payment_method TEXT NOT NULL,
      payment_status TEXT DEFAULT 'Pending',
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      razorpay_signature TEXT,
      subtotal REAL NOT NULL,
      discount REAL DEFAULT 0,
      total REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
      variant_id INTEGER REFERENCES variants(id) ON DELETE SET NULL,
      quantity INTEGER NOT NULL,
      price_at_purchase REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      discount_type TEXT NOT NULL,
      value REAL NOT NULL,
      min_order_value REAL DEFAULT 0,
      expiry DATETIME,
      usage_limit INTEGER DEFAULT 100,
      used_count INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      subscribed_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Column migration check for existing DB files
  const columns = db.prepare("PRAGMA table_info(orders)").all().map(c => c.name);
  if (!columns.includes('razorpay_order_id')) {
    try { db.exec("ALTER TABLE orders ADD COLUMN razorpay_order_id TEXT"); } catch (e) { }
  }
  if (!columns.includes('razorpay_payment_id')) {
    try { db.exec("ALTER TABLE orders ADD COLUMN razorpay_payment_id TEXT"); } catch (e) { }
  }
  if (!columns.includes('razorpay_signature')) {
    try { db.exec("ALTER TABLE orders ADD COLUMN razorpay_signature TEXT"); } catch (e) { }
  }

  seedData();
}

function seedData() {
  const catCount = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
  if (catCount === 0) {
    console.log('Seeding database initial catalog...');

    const insertCat = db.prepare('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)');
    const catAmino = insertCat.run('Amino Acids & Creatine', 'amino-creatine', 'Pure micronized creatine, BCAAs, and EAAs for peak performance').lastInsertRowid;
    const catProtein = insertCat.run('Whey & Proteins', 'proteins', 'Ultra-filtered whey isolate, concentrate, and plant proteins').lastInsertRowid;
    const catWellness = insertCat.run('Vitamins & Wellness', 'wellness', 'Essential omega-3s, multivitamins, and joint support').lastInsertRowid;

    const insertAttr = db.prepare('INSERT INTO attributes (name) VALUES (?)');
    const attrWeight = insertAttr.run('Weight').lastInsertRowid;
    const attrFlavour = insertAttr.run('Flavour').lastInsertRowid;
    const attrCapsules = insertAttr.run('Capsule Count').lastInsertRowid;

    const insertProd = db.prepare('INSERT INTO products (category_id, name, brand, description, base_image, is_featured) VALUES (?, ?, ?, ?, ?, ?)');

    const pCreatine = insertProd.run(
      catAmino,
      'Micronized Creatine Monohydrate',
      'GymSuppli Lab',
      'Pharmaceutical grade 100% pure Micronized Creatine Monohydrate. Boosts muscle strength, explosive power, ATP resynthesis, and recovery.',
      '/images/creatine.jpg',
      1
    ).lastInsertRowid;

    const pWhey = insertProd.run(
      catProtein,
      'ISO-Pure Gold Whey Isolate',
      'GymSuppli Lab',
      '27g Premium Pure Whey Isolate per serving with zero added sugar, fast absorption digestive enzymes, and rich gourmet flavors.',
      '/images/whey.jpg',
      1
    ).lastInsertRowid;

    const pFishOil = insertProd.run(
      catWellness,
      'Ultra Omega-3 Triple Strength Fish Oil',
      'GymSuppli Lab',
      'Molecularly distilled high-potency Fish Oil delivering 1000mg EPA + DHA per capsule. Zero fishy burps, supports joint & cardiovascular health.',
      '/images/fishoil.jpg',
      1
    ).lastInsertRowid;

    const insertProdAttr = db.prepare('INSERT INTO product_attributes (product_id, attribute_id) VALUES (?, ?)');
    insertProdAttr.run(pCreatine, attrWeight);
    insertProdAttr.run(pCreatine, attrFlavour);

    insertProdAttr.run(pWhey, attrWeight);
    insertProdAttr.run(pWhey, attrFlavour);

    insertProdAttr.run(pFishOil, attrCapsules);

    const insertVar = db.prepare('INSERT INTO variants (product_id, attribute_values, price, stock, sku, image) VALUES (?, ?, ?, ?, ?, ?)');
    insertVar.run(pCreatine, JSON.stringify({ Weight: '250g', Flavour: 'Unflavoured' }), 999, 45, 'CRE-250-UNF', '/images/creatine.jpg');
    insertVar.run(pCreatine, JSON.stringify({ Weight: '250g', Flavour: 'Juicy Watermelon' }), 1099, 30, 'CRE-250-WAT', '/images/creatine.jpg');
    insertVar.run(pCreatine, JSON.stringify({ Weight: '500g', Flavour: 'Unflavoured' }), 1799, 25, 'CRE-500-UNF', '/images/creatine.jpg');
    insertVar.run(pCreatine, JSON.stringify({ Weight: '500g', Flavour: 'Tropical Mango' }), 1899, 20, 'CRE-500-MAN', '/images/creatine.jpg');

    insertVar.run(pWhey, JSON.stringify({ Weight: '1kg (2.2 lbs)', Flavour: 'Dutch Chocolate' }), 2999, 50, 'WHEY-1KG-CHO', '/images/whey.jpg');
    insertVar.run(pWhey, JSON.stringify({ Weight: '1kg (2.2 lbs)', Flavour: 'French Vanilla' }), 2999, 35, 'WHEY-1KG-VAN', '/images/whey.jpg');
    insertVar.run(pWhey, JSON.stringify({ Weight: '2kg (4.4 lbs)', Flavour: 'Dutch Chocolate' }), 5499, 18, 'WHEY-2KG-CHO', '/images/whey.jpg');
    insertVar.run(pWhey, JSON.stringify({ Weight: '2kg (4.4 lbs)', Flavour: 'Cookies & Cream' }), 5499, 12, 'WHEY-2KG-CNC', '/images/whey.jpg');

    insertVar.run(pFishOil, JSON.stringify({ 'Capsule Count': '60 Softgels' }), 699, 80, 'FISH-60', '/images/fishoil.jpg');
    insertVar.run(pFishOil, JSON.stringify({ 'Capsule Count': '120 Softgels' }), 1199, 40, 'FISH-120', '/images/fishoil.jpg');

    const insertCoupon = db.prepare('INSERT INTO coupons (code, discount_type, value, min_order_value, usage_limit) VALUES (?, ?, ?, ?, ?)');
    insertCoupon.run('FIT10', 'percent', 10, 500, 500);
    insertCoupon.run('FLAT200', 'fixed', 200, 1500, 100);

    const adminUser = process.env.ADMIN_DEFAULT_USER || 'admin';
    const adminPass = process.env.ADMIN_DEFAULT_PASS || 'adminpassword';
    const hash = bcrypt.hashSync(adminPass, 10);
    db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run(adminUser, hash);

    console.log('Seeding finished successfully.');
  }
}

initDatabase();

module.exports = db;
