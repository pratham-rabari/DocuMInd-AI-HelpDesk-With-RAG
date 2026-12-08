import { SignJWT } from 'jose';
import crypto from 'node:crypto';
import type { Response } from 'express';
import  pool  from '../db.js';

export type User = { id: string; role: 'user' | 'admin' };

export const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

// Shared cookie settings
const cookie = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
};

// We store only the hash of the refresh token
export const hash = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex');

// Create a 15 minute access token
export async function setAccess(res: Response, user: User) {
  const token = await new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setExpirationTime('15m')
    .sign(secret);
  res.cookie('access', token, { ...cookie, maxAge: 15 * 60 * 1000 });
}

// Used at signup and login
export async function startSession(res: Response, user: User) {
  const refresh = crypto.randomBytes(32).toString('hex');
  await pool.query(
    `INSERT INTO refresh_tokens (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + interval '7 days')`,
    [hash(refresh), user.id]
  );
  res.cookie('refresh', refresh, {
    ...cookie, path: '/api/auth', maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  await setAccess(res, user);
}