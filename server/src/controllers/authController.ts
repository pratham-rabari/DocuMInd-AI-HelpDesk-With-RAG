import { Router, type Request, type Response } from 'express';
import argon2 from 'argon2';
import { z } from 'zod';
import pool from '../db.js';
import { startSession, setAccess, hash } from '../authentication/token.js';


// Validate credentials at the controller boundary before touching the database.
const schema = z.object({
    userName: z.string().min(2).max(32),
    email: z.string().email().toLowerCase(),
    password: z.string().min(6).max(128),
});

const schemaForLogin = z.object({
    email: z.string().email().toLowerCase(),
    password: z.string().min(6).max(128),
});

interface AuthRequest extends Request {
    cookies: Record<string, string | undefined>;
}

// Register a new user and start a session after a successful insert.
export const register = async (req: Request, res: Response) => {
    const input = schema.safeParse(req.body);
    if (!input.success) return res.status(400).json({ error: 'Invalid input' });

    // Argon2 stores a salted hash, so the plain-text password is never persisted.
    const passwordHash = await argon2.hash(input.data.password);
    console.log(passwordHash);
    const { rows } = await pool.query(
        `INSERT INTO users (name,email, password_hash, role) VALUES ($1, $2, $3, 'user')
     ON CONFLICT (email) DO NOTHING RETURNING id, role`,
        [input.data.userName, input.data.email, passwordHash]
    );
    if (!rows[0]) return res.status(409).json({ error: 'Email already registered' });

    await startSession(res, rows[0]);
    res.status(201).json({ role: rows[0].role });
};

// Verify existing credentials and create a new access/refresh session.
export const login = async (req: Request, res: Response) => {
    const input = schemaForLogin.safeParse(req.body);
    if (!input.success) return void res.status(400).json({ error: 'Invalid input' });

    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [input.data.email]);
    const user = rows[0];
    if (!user || !(await argon2.verify(user.password_hash, input.data.password))) {
        return void res.status(401).json({ error: 'Invalid credentials' });
    }

    await startSession(res, user);
    res.json({ role: user.role });
};

// Give a new access token if the refresh token is valid.
export const refresh = async (req: AuthRequest, res: Response) => {
    const { rows } = await pool.query(
        `SELECT u.id, u.role FROM refresh_tokens t
     JOIN users u ON u.id = t.user_id
     WHERE t.token_hash = $1 AND t.expires_at > now()`,
        [hash(req.cookies.refresh ?? '')]
    );
    if (!rows[0]) return void res.sendStatus(401);

    await setAccess(res, rows[0]);
    res.json({ role: rows[0].role });
};

// Revoke the refresh token and remove authentication cookies.
export const logout = async (req: AuthRequest, res: Response) => {
    await pool.query('DELETE FROM refresh_tokens WHERE token_hash = $1',
        [hash(req.cookies.refresh ?? '')]);
    res.clearCookie('access');
    res.clearCookie('refresh', { path: '/api/auth' });
    res.sendStatus(204);
};

