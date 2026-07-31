const bcrypt = require('bcryptjs');
const supabase = require('./lib/supabaseClient');
require('dotenv').config();

async function seedSupabase() {
  console.log('--- CHECKING / SEEDING SUPABASE DATABASE ---');

  if (!process.env.SUPABASE_URL || process.env.SUPABASE_URL.includes('placeholder')) {
    console.log('⚠️ SUPABASE_URL is not set or using placeholder. Skipping automatic seeding.');
    return;
  }

  try {
    const { data: existingCats, error: catErr } = await supabase.from('categories').select('id');
    if (catErr) {
      console.warn('Supabase query error checking categories:', catErr.message);
      return;
    }

    if (existingCats && existingCats.length > 0) {
      console.log('✔ Supabase database already contains data. Seeding skipped.');
      return;
    }

    console.log('Seeding Supabase initial catalog...');

    // 1. Insert Categories
    const { data: cats, error: insertCatErr } = await supabase.from('categories').insert([
      { name: 'Amino Acids & Creatine', slug: 'amino-creatine', description: 'Pure micronized creatine, BCAAs, and EAAs for peak performance' },
      { name: 'Whey & Proteins', slug: 'proteins', description: 'Ultra-filtered whey isolate, concentrate, and plant proteins' },
      { name: 'Vitamins & Wellness', slug: 'wellness', description: 'Essential omega-3s, multivitamins, and joint support' }
    ]).select();

    if (insertCatErr) throw insertCatErr;

    const catMap = {};
    cats.forEach(c => catMap[c.slug] = c.id);

    // 2. Insert Attributes
    const { data: attrs, error: attrErr } = await supabase.from('attributes').insert([
      { name: 'Weight' },
      { name: 'Flavour' },
      { name: 'Capsule Count' }
    ]).select();

    if (attrErr) throw attrErr;

    const attrMap = {};
    attrs.forEach(a => attrMap[a.name] = a.id);

    // 3. Insert Products
    const { data: prods, error: prodErr } = await supabase.from('products').insert([
      {
        category_id: catMap['amino-creatine'],
        name: 'Micronized Creatine Monohydrate',
        brand: 'GymSuppli Lab',
        description: 'Pharmaceutical grade 100% pure Micronized Creatine Monohydrate. Boosts muscle strength, explosive power, ATP resynthesis, and recovery.',
        base_image: '/images/creatine.jpg',
        is_featured: 1
      },
      {
        category_id: catMap['proteins'],
        name: 'ISO-Pure Gold Whey Isolate',
        brand: 'GymSuppli Lab',
        description: '27g Premium Pure Whey Isolate per serving with zero added sugar, fast absorption digestive enzymes, and rich gourmet flavors.',
        base_image: '/images/whey.jpg',
        is_featured: 1
      },
      {
        category_id: catMap['wellness'],
        name: 'Ultra Omega-3 Triple Strength Fish Oil',
        brand: 'GymSuppli Lab',
        description: 'Molecularly distilled high-potency Fish Oil delivering 1000mg EPA + DHA per capsule. Zero fishy burps, supports joint & cardiovascular health.',
        base_image: '/images/fishoil.jpg',
        is_featured: 1
      }
    ]).select();

    if (prodErr) throw prodErr;

    const pCreatine = prods.find(p => p.name.includes('Creatine')).id;
    const pWhey = prods.find(p => p.name.includes('Whey')).id;
    const pFishOil = prods.find(p => p.name.includes('Fish')).id;

    // 4. Product Attributes Mapping
    await supabase.from('product_attributes').insert([
      { product_id: pCreatine, attribute_id: attrMap['Weight'] },
      { product_id: pCreatine, attribute_id: attrMap['Flavour'] },
      { product_id: pWhey, attribute_id: attrMap['Weight'] },
      { product_id: pWhey, attribute_id: attrMap['Flavour'] },
      { product_id: pFishOil, attribute_id: attrMap['Capsule Count'] }
    ]);

    // 5. Insert Variants
    await supabase.from('variants').insert([
      { product_id: pCreatine, attribute_values: { Weight: '250g', Flavour: 'Unflavoured' }, price: 999, stock: 45, sku: 'CRE-250-UNF', image: '/images/creatine.jpg' },
      { product_id: pCreatine, attribute_values: { Weight: '250g', Flavour: 'Juicy Watermelon' }, price: 1099, stock: 30, sku: 'CRE-250-WAT', image: '/images/creatine.jpg' },
      { product_id: pCreatine, attribute_values: { Weight: '500g', Flavour: 'Unflavoured' }, price: 1799, stock: 25, sku: 'CRE-500-UNF', image: '/images/creatine.jpg' },
      { product_id: pCreatine, attribute_values: { Weight: '500g', Flavour: 'Tropical Mango' }, price: 1899, stock: 20, sku: 'CRE-500-MAN', image: '/images/creatine.jpg' },

      { product_id: pWhey, attribute_values: { Weight: '1kg (2.2 lbs)', Flavour: 'Dutch Chocolate' }, price: 2999, stock: 50, sku: 'WHEY-1KG-CHO', image: '/images/whey.jpg' },
      { product_id: pWhey, attribute_values: { Weight: '1kg (2.2 lbs)', Flavour: 'French Vanilla' }, price: 2999, stock: 35, sku: 'WHEY-1KG-VAN', image: '/images/whey.jpg' },
      { product_id: pWhey, attribute_values: { Weight: '2kg (4.4 lbs)', Flavour: 'Dutch Chocolate' }, price: 5499, stock: 18, sku: 'WHEY-2KG-CHO', image: '/images/whey.jpg' },
      { product_id: pWhey, attribute_values: { Weight: '2kg (4.4 lbs)', Flavour: 'Cookies & Cream' }, price: 5499, stock: 12, sku: 'WHEY-2KG-CNC', image: '/images/whey.jpg' },

      { product_id: pFishOil, attribute_values: { 'Capsule Count': '60 Softgels' }, price: 699, stock: 80, sku: 'FISH-60', image: '/images/fishoil.jpg' },
      { product_id: pFishOil, attribute_values: { 'Capsule Count': '120 Softgels' }, price: 1199, stock: 40, sku: 'FISH-120', image: '/images/fishoil.jpg' }
    ]);

    // 6. Insert Coupons
    await supabase.from('coupons').insert([
      { code: 'FIT10', discount_type: 'percent', value: 10, min_order_value: 500, usage_limit: 500, used_count: 0 },
      { code: 'FLAT200', discount_type: 'fixed', value: 200, min_order_value: 1500, usage_limit: 100, used_count: 0 }
    ]);

    // 7. Insert Default Admin User
    const adminUser = process.env.ADMIN_DEFAULT_USER || 'admin';
    const adminPass = process.env.ADMIN_DEFAULT_PASS || 'adminpassword';
    const hash = bcrypt.hashSync(adminPass, 10);
    await supabase.from('admin_users').insert([{ username: adminUser, password_hash: hash }]);

    console.log('✔ Supabase database seeded successfully!');
  } catch (err) {
    console.error('Supabase seeding error:', err.message || err);
  }
}

if (require.main === module) {
  seedSupabase();
}

module.exports = seedSupabase;
