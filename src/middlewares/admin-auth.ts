import { createMiddleware } from 'hono/factory';
import jwt from 'jsonwebtoken';
import type { Env } from '../common/types.js';
import { env } from '../config/env.js';
import { t } from '../common/i18n.js';

export interface AdminTokenPayload {
  id: string;
  email: string;
  role: string;
}

export const adminAuth = createMiddleware<Env>(async (c, next) => {
  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ success: false, message: t('UNAUTHORIZED') }, 401);
  }

  const token = authHeader.slice(7);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AdminTokenPayload;
    c.set('user', { id: payload.id, email: payload.email, role: payload.role });
    await next();
  } catch {
    return c.json({ success: false, message: t('INVALID_TOKEN') }, 401);
  }
});

export const requireRole = (...roles: string[]) =>
  createMiddleware<Env>(async (c, next) => {
    const user = c.get('user');

    if (!user || !roles.includes(user.role)) {
      return c.json({ success: false, message: t('FORBIDDEN') }, 403);
    }

    await next();
  });
