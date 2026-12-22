import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { createUser, findUserByEmail } from '../models/userModel.js';

const BCRYPT_SALT_ROUNDS = 12;

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'strict' : 'lax',
    maxAge: env.jwt.cookieMaxAgeMs,
    path: '/',
  };
}

export async function register(req, res, next) {
  try {
    const { fullName, email, phone, password } = req.body;

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address is already registered.',
        errors: { email: 'Email address is already in use.' },
      });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const user = await createUser({
      fullName,
      email,
      phone,
      passwordHash,
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Please log in.',
      user,
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const userRecord = await findUserByEmail(email);
    if (!userRecord) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      userRecord.password_hash
    );
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    if (!userRecord.is_active) {
      const { maxAge: _maxAge, ...clearOptions } = getCookieOptions();
      res.clearCookie(env.jwt.cookieName, clearOptions);
      return res.status(403).json({
        success: false,
        message:
          'Your account has been deactivated. Please contact an administrator.',
      });
    }

    const token = jwt.sign(
      { sub: userRecord.id, email: userRecord.email, role: userRecord.role },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );

    res.cookie(env.jwt.cookieName, token, getCookieOptions());

    const safeUser = {
      id: userRecord.id,
      full_name: userRecord.full_name,
      email: userRecord.email,
      phone: userRecord.phone,
      role: userRecord.role,
      is_active: Boolean(userRecord.is_active),
      created_at: userRecord.created_at,
    };

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      user: safeUser,
    });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  const { maxAge: _maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie(env.jwt.cookieName, clearOptions);

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export function me(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}
