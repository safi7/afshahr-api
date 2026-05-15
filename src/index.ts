import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { serve } from '@hono/node-server';
import type { Env } from './common/types.js';
import { env } from './config/env.js';
import { tenantMiddleware } from './middlewares/tenant.js';
import { errorHandler } from './middlewares/error-handler.js';
import { products } from './modules/products/products.routes.js';
import { orders } from './modules/orders/orders.routes.js';
import { tenants } from './modules/tenants/tenants.routes.js';
import { crm } from './modules/crm/crm.routes.js';

const app = new Hono<Env>();

// Global plugins
app.use('*', logger());
app.use(
  '*',
  cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'x-tenant-id'],
  })
);

// Error handler
app.onError(errorHandler);

// Health check (no tenant required)
app.get('/health', (c) =>
  c.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() })
);

// Tenant management routes (no tenant context needed — admin-level)
app.route('/tenants', tenants);

// CRM routes (admin panel)
app.route('/crm', crm);

// Tenant isolation middleware for commerce routes
app.use('/products/*', tenantMiddleware);
app.use('/orders/*', tenantMiddleware);

// Module routes
app.route('/products', products);
app.route('/orders', orders);

// RPC type export for frontend inference
export type AppType = typeof app;

// Server bootstrap
console.log(`[AfShahr API] Running on port ${env.PORT} (${env.NODE_ENV})`);
serve({ fetch: app.fetch, port: env.PORT });
