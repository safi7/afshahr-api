import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { Env } from '../../common/types.js';
import { t } from '../../common/i18n.js';
import { adminAuth, requireRole } from '../../middlewares/admin-auth.js';
import { CrmService } from './crm.service.js';
import {
  loginSchema,
  createAdminSchema,
  updateAdminSchema,
  verifyTenantSchema,
  listAdminsQuerySchema,
} from './crm.schema.js';

const crm = new Hono<Env>();
const service = new CrmService();

// --- Public: Login ---
crm.post('/auth/login', zValidator('json', loginSchema), async (c) => {
  const body = c.req.valid('json');
  const result = await service.login(body);

  if (!result) {
    return c.json({ success: false, message: t('INVALID_CREDENTIALS') }, 401);
  }

  return c.json({ success: true, data: result });
});

// --- Protected: Get current admin profile ---
crm.get('/auth/me', adminAuth, async (c) => {
  const user = c.get('user')!;
  const admin = await service.getAdminById(user.id);

  if (!admin) {
    return c.json({ success: false, message: t('ADMIN_NOT_FOUND') }, 404);
  }

  return c.json({ success: true, data: admin });
});

// --- Protected: Admin management (SUPER_ADMIN only) ---
crm.get(
  '/admins',
  adminAuth,
  requireRole('SUPER_ADMIN'),
  zValidator('query', listAdminsQuerySchema),
  async (c) => {
    const query = c.req.valid('query');
    const result = await service.listAdmins(query);
    return c.json({ success: true, data: result });
  }
);

crm.get('/admins/:id', adminAuth, requireRole('SUPER_ADMIN'), async (c) => {
  const id = c.req.param('id');
  const admin = await service.getAdminById(id);

  if (!admin) {
    return c.json({ success: false, message: t('ADMIN_NOT_FOUND') }, 404);
  }

  return c.json({ success: true, data: admin });
});

crm.post(
  '/admins',
  adminAuth,
  requireRole('SUPER_ADMIN'),
  zValidator('json', createAdminSchema),
  async (c) => {
    const body = c.req.valid('json');
    const admin = await service.createAdmin(body);
    return c.json({ success: true, message: t('ADMIN_CREATED'), data: admin }, 201);
  }
);

crm.put(
  '/admins/:id',
  adminAuth,
  requireRole('SUPER_ADMIN'),
  zValidator('json', updateAdminSchema),
  async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const admin = await service.updateAdmin(id, body);
    return c.json({ success: true, data: admin });
  }
);

crm.delete('/admins/:id', adminAuth, requireRole('SUPER_ADMIN'), async (c) => {
  const id = c.req.param('id');
  await service.deleteAdmin(id);
  return c.json({ success: true });
});

// --- Protected: Tenant verification ---
crm.get('/tenants/pending', adminAuth, requireRole('SUPER_ADMIN', 'ADMIN'), async (c) => {
  const page = Number(c.req.query('page') || '1');
  const limit = Number(c.req.query('limit') || '20');
  const result = await service.listPendingTenants(page, limit);
  return c.json({ success: true, data: result });
});

crm.patch(
  '/tenants/:id/verify',
  adminAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  zValidator('json', verifyTenantSchema),
  async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const tenant = await service.verifyTenant(id, body);
    return c.json({ success: true, message: t('TENANT_VERIFIED'), data: tenant });
  }
);

export { crm };
