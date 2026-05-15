import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { Env } from '../../common/types.js';
import { t } from '../../common/i18n.js';
import { TenantService } from './tenants.service.js';
import {
  createTenantSchema,
  updateTenantSchema,
  listTenantsQuerySchema,
} from './tenants.schema.js';

const tenants = new Hono<Env>();
const service = new TenantService();

tenants.get('/', zValidator('query', listTenantsQuerySchema), async (c) => {
  const query = c.req.valid('query');
  const result = await service.list(query);
  return c.json({ success: true, data: result });
});

tenants.get('/:id', async (c) => {
  const id = c.req.param('id');
  const tenant = await service.getById(id);

  if (!tenant) {
    return c.json({ success: false, message: t('TENANT_NOT_FOUND') }, 404);
  }

  return c.json({ success: true, data: tenant });
});

tenants.post('/', zValidator('json', createTenantSchema), async (c) => {
  const body = c.req.valid('json');
  const tenant = await service.create(body);
  return c.json({ success: true, message: t('TENANT_CREATED'), data: tenant }, 201);
});

tenants.put('/:id', zValidator('json', updateTenantSchema), async (c) => {
  const id = c.req.param('id');
  const body = c.req.valid('json');
  const tenant = await service.update(id, body);
  return c.json({ success: true, data: tenant });
});

tenants.delete('/:id', async (c) => {
  const id = c.req.param('id');
  await service.delete(id);
  return c.json({ success: true }, 200);
});

export { tenants };
