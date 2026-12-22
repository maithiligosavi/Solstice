import { pool } from '../config/db.js';

/**
 * Insert a new enquiry (linked to user_id if logged in, or NULL for guests).
 */
export async function createEnquiry({
  userId = null,
  fullName,
  email,
  phone,
  subject,
  message,
}) {
  const [result] = await pool.execute(
    `INSERT INTO enquiries (user_id, full_name, email, phone, subject, message)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, fullName, email, phone, subject, message]
  );

  const [rows] = await pool.execute(
    'SELECT id, user_id, full_name, email, phone, subject, message, status, created_at FROM enquiries WHERE id = ? LIMIT 1',
    [result.insertId]
  );

  return rows[0] || null;
}
