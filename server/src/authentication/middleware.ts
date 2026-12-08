import type { Request, Response, NextFunction } from 'express';
import { jwtVerify } from 'jose';
import { secret } from './token.js';

// Is the user logged in?
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const { payload } = await jwtVerify(req.cookies.access, secret);
    res.locals.userId = payload.sub;
    res.locals.role = payload.role;
    next();
  } catch {
    res.sendStatus(401);
  }
}

// Is the user an admin?
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (res.locals.role !== 'admin') return void res.sendStatus(403);
  next();
}

// Basic CSRF protection: our React app sends this header
export function csrf(req: Request, res: Response, next: NextFunction) {
  if (req.method !== 'GET' && req.get('X-Requested-With') !== 'app') {
    return void res.sendStatus(403);
  }
  next();
}