import { createMiddleware } from 'hono/factory';
import type { Env } from '../common/types.js';
import { t } from '../common/i18n.js';

export const tenantMiddleware = createMiddleware<Env>(async (c, next) => {
  let tenantId = c.req.header('x-tenant-id');

  if (!tenantId) {
    const host = c.req.header('host') || '';
    const subdomain = host.split('.')[0];
    if (subdomain && subdomain !== 'api' && subdomain !== 'localhost') {
      tenantId = subdomain;
    }
  }

  if (!tenantId) {
    return c.json({ success: false, message: t('TENANT_REQUIRED') }, 400);
  }

  c.set('tenantId', tenantId);
  await next();
});
