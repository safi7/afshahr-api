import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { Env } from '../../common/types.js';
import { t } from '../../common/i18n.js';
import { ProductService } from './products.service.js';
import {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} from './products.schema.js';

const products = new Hono<Env>();

products.get('/', zValidator('query', listProductsQuerySchema), async (c) => {
  const tenantId = c.get('tenantId');
  const query = c.req.valid('query');
  const service = new ProductService(tenantId);
  const result = await service.list(query);
  return c.json({ success: true, data: result });
});

products.get('/:id', async (c) => {
  const tenantId = c.get('tenantId');
  const id = c.req.param('id');
  const service = new ProductService(tenantId);
  const product = await service.getById(id);

  if (!product) {
    return c.json({ success: false, message: t('PRODUCT_NOT_FOUND') }, 404);
  }

  return c.json({ success: true, data: product });
});

products.post('/', zValidator('json', createProductSchema), async (c) => {
  const tenantId = c.get('tenantId');
  const body = c.req.valid('json');
  const service = new ProductService(tenantId);
  const product = await service.create(body);
  return c.json({ success: true, message: t('PRODUCT_CREATED'), data: product }, 201);
});

products.put('/:id', zValidator('json', updateProductSchema), async (c) => {
  const tenantId = c.get('tenantId');
  const id = c.req.param('id');
  const body = c.req.valid('json');
  const service = new ProductService(tenantId);
  const product = await service.update(id, body);
  return c.json({ success: true, data: product });
});

products.delete('/:id', async (c) => {
  const tenantId = c.get('tenantId');
  const id = c.req.param('id');
  const service = new ProductService(tenantId);
  await service.delete(id);
  return c.json({ success: true }, 200);
});

export { products };
