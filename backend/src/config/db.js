import mysql from 'mysql2/promise';
import { env } from './env.js';

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: env.db.connectionLimit,
  queueLimit: 0,
  charset: 'utf8mb4',
});

/**
 * Verifies that the MySQL connection pool can reach the database
 * and that the required tables exist.
 */
export async function verifyDatabaseConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    const [tables] = await connection.query(
      `SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN ('users', 'enquiries')`,
      [env.db.database]
    );
    const tableNames = tables.map((row) => row.TABLE_NAME);
    if (!tableNames.includes('users') || !tableNames.includes('enquiries')) {
      throw new Error(
        `Missing required tables in '${env.db.database}'. Found: [${tableNames.join(', ')}]. Run database.sql first.`
      );
    }
  } finally {
    connection.release();
  }
}
