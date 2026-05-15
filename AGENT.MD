# AfShahr API — Agent Operational Log

## Project Status: Complete

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| hono | ^4.6.16 | Core HTTP framework |
| @hono/node-server | ^1.13.7 | Node.js adapter for Hono |
| @hono/zod-openapi | ^0.18.4 | OpenAPI schema generation |
| @hono/zod-validator | ^0.4.2 | Request validation middleware |
| @prisma/client | ^6.2.1 | Database ORM client |
| zod | ^3.24.1 | Schema validation |
| prisma | ^6.2.1 | Database tooling (dev) |
| tsx | ^4.19.2 | TypeScript execution (dev) |
| typescript | ^5.7.3 | Type system (dev) |

## Configuration Deployed

- `tsconfig.json` — ESNext modules, bundler resolution, strict mode
- `.env.example` — DATABASE_URL, PORT, NODE_ENV, DEFAULT_LOCALE
- `Dockerfile` — Multi-stage Node 20 Alpine build
- `docker-compose.yml` — PostgreSQL 16 + API service

## Schema Relations (Prisma)

```
AdminUser — Platform-level admin (no tenant scope)
Tenant (1) → (*) User
Tenant (1) → (*) Product
Tenant (1) → (*) Order
Order  (1) → (*) OrderItem
Product(1) → (*) OrderItem
User   (1) → (*) Order
```

All commerce models enforce `tenantId` with composite indexes for query performance.
AdminUser is platform-scoped (CRM/CMS) and separate from tenant Users.

## Architecture Decisions

1. Tenant isolation via Prisma `$extends` query interceptor — auto-injects `tenantId` filter on all operations
2. Tenant resolution: `x-tenant-id` header → subdomain extraction fallback
3. i18n: 5 locales (ps, fa, en, fr, nl) with Pashto default
4. RPC type export (`AppType`) from entry point for frontend type inference
5. Zod validators applied at route level via `@hono/zod-validator`
6. Typed environment config via Zod schema validation (`src/config/env.ts`)

## Modules Implemented

- `tenants` — Full CRUD with pagination, active status filtering, aggregate counts
- `products` — Full CRUD with pagination, status filtering, Zod validation
- `orders` — Full CRUD with nested order items, status transitions, user association
- `crm` — Admin authentication (JWT), admin CRUD (SUPER_ADMIN only), tenant verification workflow

## API Endpoints

### CRM (Admin Panel — JWT protected)
- `POST /crm/auth/login` — Admin login (returns JWT)
- `GET /crm/auth/me` — Get current admin profile
- `GET /crm/admins` — List admins (SUPER_ADMIN only)
- `GET /crm/admins/:id` — Get admin by ID (SUPER_ADMIN only)
- `POST /crm/admins` — Create admin (SUPER_ADMIN only)
- `PUT /crm/admins/:id` — Update admin (SUPER_ADMIN only)
- `DELETE /crm/admins/:id` — Delete admin (SUPER_ADMIN only)
- `GET /crm/tenants/pending` — List pending tenants (SUPER_ADMIN, ADMIN)
- `PATCH /crm/tenants/:id/verify` — Verify/reject/suspend tenant (SUPER_ADMIN, ADMIN)

### Tenants (Admin — no tenant context)
- `GET /tenants` — List tenants (paginated, filterable by isActive)
- `GET /tenants/:id` — Get tenant by ID (includes counts)
- `POST /tenants` — Create tenant
- `PUT /tenants/:id` — Update tenant
- `DELETE /tenants/:id` — Delete tenant

### Products (Tenant-scoped)
- `GET /products` — List products (paginated, filterable by status)
- `GET /products/:id` — Get product by ID
- `POST /products` — Create product
- `PUT /products/:id` — Update product
- `DELETE /products/:id` — Delete product

### Orders (Tenant-scoped)
- `GET /orders` — List orders (paginated, filterable by status/userId)
- `GET /orders/:id` — Get order with items and user
- `POST /orders` — Create order with line items (auto-calculates total)
- `PATCH /orders/:id/status` — Update order status
- `DELETE /orders/:id` — Cancel order

### System
- `GET /health` — Health check

## Seed Data

- 2 tenants (Kabul Store, Herat Market)
- 2 users (one owner per tenant)
- 3 products (2 for tenant 1, 1 for tenant 2)
