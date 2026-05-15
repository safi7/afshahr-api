import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { Env } from '../../common/types.js';
import { t } from '../../common/i18n.js';
import { OrderService } from './orders.service.js';
import {
  createOrderSchema,
  updateOrderStatusSchema,
  listOrdersQuerySchema,
} from './orders.schema.js';

const orders = new Hono<Env>();

orders.get('/', zValidator('query', listOrdersQuerySchema), async (c) => {
  const tenantId = c.get('tenantId');
  const query = c.req.valid('query');
  const service = new OrderService(tenantId);
  const result = await service.list(query);
  return c.json({ success: true, data: result });
});

orders.get('/:id', async (c) => {
  const tenantId = c.get('tenantId');
  const id = c.req.param('id');
  const service = new OrderService(tenantId);
  const order = await service.getById(id);

  if (!order) {
    return c.json({ success: false, message: t('ORDER_NOT_FOUND') }, 404);
  }

  return c.json({ success: true, data: order });
});

orders.post('/', zValidator('json', createOrderSchema), async (c) => {
  const tenantId = c.get('tenantId');
  const body = c.req.valid('json');
  const service = new OrderService(tenantId);
  const order = await service.create(body);
  return c.json({ success: true, message: t('ORDER_CREATED'), data: order }, 201);
});

orders.patch('/:id/status', zValidator('json', updateOrderStatusSchema), async (c) => {
  const tenantId = c.get('tenantId');
  const id = c.req.param('id');
  const body = c.req.valid('json');
  const service = new OrderService(tenantId);
  const order = await service.updateStatus(id, body.status);
  return c.json({ success: true, data: order });
});

orders.delete('/:id', async (c) => {
  const tenantId = c.get('tenantId');
  const id = c.req.param('id');
  const service = new OrderService(tenantId);
  await service.cancel(id);
  return c.json({ success: true, message: t('ORDER_CANCELLED') });
});

export { orders };
