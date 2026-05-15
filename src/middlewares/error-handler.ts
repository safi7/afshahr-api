import type { ErrorHandler } from 'hono';
import { ZodError } from 'zod';
import type { Env } from '../common/types.js';
import { t } from '../common/i18n.js';

export const errorHandler: ErrorHandler<Env> = (err, c) => {
  if (err instanceof ZodError) {
    return c.json(
      {
        success: false,
        message: t('VALIDATION_ERROR'),
        errors: err.errors.map((e) => ({
          path: e.path.join('.'),
          message: e.message,
        })),
      },
      422
    );
  }

  console.error('[ERROR]', err.message);
  return c.json({ success: false, message: t('INTERNAL_ERROR') }, 500);
};
