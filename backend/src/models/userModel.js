import { pool } from '../config/db.js';

/**
 * Find a user by email (includes password_hash for authentication only).
 */
export async function findUserByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT id, full_name, email, phone, role, password_hash, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

/**
 * Find a user by ID without exposing password_hash.
 */
export async function findSafeUserById(id) {
  const [rows] = await pool.execute(
    'SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

/**
 * Insert a new user and return the safe user record.
 * Public registration always assigns the 'customer' role.
 */
export async function createUser({ fullName, email, phone, passwordHash }) {
  const [result] = await pool.execute(
    "INSERT INTO users (full_name, email, phone, role, password_hash) VALUES (?, ?, ?, 'customer', ?)",
    [fullName, email, phone, passwordHash]
  );
  return findSafeUserById(result.insertId);
}
