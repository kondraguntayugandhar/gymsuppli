const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createSecondAdmin() {
  console.log('--- ADMIN USER CREATION NOTICE ---');
  console.log('Admin credentials are managed via environment configuration (ADMIN_DEFAULT_USER / ADMIN_DEFAULT_PASS) or Prisma DB seed.');
  const username = process.env.ADMIN_DEFAULT_USER || 'yugandhar';
  const password = process.env.ADMIN_DEFAULT_PASS || 'GymSuppli@2026Secure';
  console.log(`Default Admin configured: ${username}`);
}

if (require.main === module) {
  createSecondAdmin();
}

module.exports = createSecondAdmin;
