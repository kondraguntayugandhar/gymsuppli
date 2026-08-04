const bcrypt = require('bcryptjs');
const supabase = require('./lib/supabaseClient');
require('dotenv').config();

async function createSecondAdmin() {
  console.log('--- CREATING SECOND ADMIN USER ---');

  if (!process.env.SUPABASE_URL || process.env.SUPABASE_URL.includes('placeholder')) {
    console.log('⚠️ SUPABASE_URL is not set or using placeholder.');
    return;
  }

  try {
    const username = 'yugi';
    const password = 'yugi';
    const hash = bcrypt.hashSync(password, 10);

    // Check if yugi user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (checkError) {
      console.error('Error checking existing admin user:', checkError.message);
      return;
    }

    if (existingUser) {
      console.log(`ℹ️ Admin user "${username}" already exists.`);
      return;
    }

    // Insert new admin user row without touching existing admin rows
    const { error } = await supabase
      .from('admin_users')
      .insert([{ username, password_hash: hash }]);

    if (error) {
      console.error('Failed to create admin user:', error.message);
    } else {
      console.log(`✔ Admin user "${username}" created successfully!`);
    }
  } catch (err) {
    console.error('Error creating second admin:', err.message || err);
  }
}

if (require.main === module) {
  createSecondAdmin();
}

module.exports = createSecondAdmin;
