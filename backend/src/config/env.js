import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

if (!process.env.JWT_SECRET) {
  if (isProduction) {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
  console.warn(
    '[env] Warning: JWT_SECRET is not set. Using an ephemeral development secret.'
  );
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT) || 5000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'footwear_store',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  },
  jwt: {
    secret:
      process.env.JWT_SECRET ||
      'dev-only-insecure-secret-change-in-backend-env-file',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    cookieName: process.env.COOKIE_NAME || 'solstice_token',
    cookieMaxAgeMs: Number(process.env.COOKIE_MAX_AGE_MS) || 60 * 60 * 1000,
  },
  shop: {
    shippingCharge: Number(process.env.SHIPPING_CHARGE_INR ?? 149),
    freeShippingThreshold: Number(process.env.FREE_SHIPPING_THRESHOLD_INR ?? 2999),
  },
};
