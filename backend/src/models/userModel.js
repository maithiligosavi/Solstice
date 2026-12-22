import { pool } from '../config/db.js';

function normalizeSafeUser(row) {
  if (!row) return null;
  return {
    ...row,
    is_active: Boolean(row.is_active),
  };
}

/**
 * Find a user by email (includes password_hash for authentication only).
 */
export async function findUserByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT id, full_name, email, phone, role, is_active, password_hash, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  if (!rows[0]) return null;
  return {
    ...rows[0],
    is_active: Boolean(rows[0].is_active),
  };
}

/**
 * Find a user by ID without exposing password_hash.
 */
export async function findSafeUserById(id) {
  const [rows] = await pool.execute(
    'SELECT id, full_name, email, phone, role, is_active, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return normalizeSafeUser(rows[0]);
}

/**
 * Insert a new user and return the safe user record.
 * Public registration always assigns the 'customer' role and active status.
 */
export async function createUser({ fullName, email, phone, passwordHash }) {
  const [result] = await pool.execute(
    "INSERT INTO users (full_name, email, phone, role, is_active, password_hash) VALUES (?, ?, ?, 'customer', 1, ?)",
    [fullName, email, phone, passwordHash]
  );
  return findSafeUserById(result.insertId);
}
