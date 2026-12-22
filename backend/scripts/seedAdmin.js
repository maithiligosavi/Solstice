import bcrypt from 'bcrypt';
import { pool } from '../src/config/db.js';
import { env } from '../src/config/env.js';

const BCRYPT_SALT_ROUNDS = 12;

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        args[key] = next;
        i += 1;
      } else {
        args[key] = true;
      }
    }
  }
  return args;
}

async function seedAdmin() {
  const args = parseArgs(process.argv.slice(2));
  const email = (args.email || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = args.password || process.env.ADMIN_PASSWORD || '';
  const fullName = (args.name || process.env.ADMIN_NAME || 'Solstice Admin').trim();
  const phone = (args.phone || process.env.ADMIN_PHONE || '+91 98765 00000').trim();

  if (!email || !password) {
    console.error(
      'Usage: node scripts/seedAdmin.js --email admin@solstice.com --password "YourStrongPassword" [--name "Admin Name"] [--phone "+1 555 0100"]\n' +
        'Or set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env.'
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('[seedAdmin] Password must be at least 8 characters long.');
    process.exit(1);
  }

  console.log(`[seedAdmin] Connecting to '${env.db.database}'...`);

  const [existingRows] = await pool.execute(
    'SELECT id, email, role FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  if (existingRows.length > 0) {
    const existing = existingRows[0];
    await pool.execute(
      'UPDATE users SET role = ?, full_name = ?, phone = ?, password_hash = ? WHERE id = ?',
      ['admin', fullName, phone, passwordHash, existing.id]
    );
    console.log(
      `[seedAdmin] Updated existing user #${existing.id} (${email}) to role 'admin'.`
    );
  } else {
    const [result] = await pool.execute(
      'INSERT INTO users (full_name, email, phone, role, password_hash) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, phone, 'admin', passwordHash]
    );
    console.log(
      `[seedAdmin] Created new admin user #${result.insertId} (${email}).`
    );
  }
}

seedAdmin()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[seedAdmin] Failed:', err.message);
    process.exit(1);
  });
