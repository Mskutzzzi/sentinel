require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./config/db');

const ADMINS = [
  { name: 'Benjamin Budhram Admin', email: 'budhramb@student.wpunj.edu', password: 'Benb2026' },
  { name: 'Robert Jones Admin',     email: 'jonesr47@student.wpunj.edu', password: 'Robj2026' },
  { name: 'Mohammad Khwaja Admin',  email: 'khwajam@student.wpunj.edu',  password: 'Mohammad2026' },
];

async function seedAdmins() {
  try {
    for (const admin of ADMINS) {
      const existing = await db.query('SELECT id FROM users WHERE email = $1', [admin.email]);
      if (existing.rows.length > 0) {
        console.log(`Skipping ${admin.email} — already exists.`);
        continue;
      }
      const password_hash = await bcrypt.hash(admin.password, 12);
      const result = await db.query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, 'admin')
         RETURNING id, name, email, role`,
        [admin.name, admin.email, password_hash]
      );
      console.log(`Created: ${result.rows[0].name} (${result.rows[0].email})`);
    }
    console.log('\nDone!');
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  } finally {
    await db.pool.end();
  }
}

seedAdmins();
