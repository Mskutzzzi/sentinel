require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./config/db');

const ADMIN = {
  name:     process.env.ADMIN_NAME,
  email:    process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
};

if (!ADMIN.name || !ADMIN.email || !ADMIN.password) {
  console.error('Error: ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in .env');
  process.exit(1);
}

async function seedAdmin() {
  try {
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [ADMIN.email]);

    if (existing.rows.length > 0) {
      console.log(`Admin account already exists for ${ADMIN.email}. Skipping.`);
      process.exit(0);
    }

    const password_hash = await bcrypt.hash(ADMIN.password, 12);

    const result = await db.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       RETURNING id, name, email, role`,
      [ADMIN.name, ADMIN.email, password_hash]
    );

    console.log('Admin account created:');
    console.table(result.rows[0]);
    console.log('\nIMPORTANT: Change the default password immediately if you used the default.');
  } catch (err) {
    console.error('Error seeding admin:', err.message);
    process.exit(1);
  } finally {
    await db.pool.end();
  }
}

seedAdmin();
