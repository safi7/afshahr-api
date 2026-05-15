import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create tenants
  const tenant1 = await prisma.tenant.upsert({
    where: { subdomain: 'kabul-store' },
    update: {},
    create: {
      name: 'Kabul Store',
      subdomain: 'kabul-store',
      isActive: true,
    },
  });

  const tenant2 = await prisma.tenant.upsert({
    where: { subdomain: 'herat-market' },
    update: {},
    create: {
      name: 'Herat Market',
      subdomain: 'herat-market',
      isActive: true,
    },
  });

  // Create users
  const user1 = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant1.id, email: 'admin@kabulstore.af' } },
    update: {},
    create: {
      tenantId: tenant1.id,
      email: 'admin@kabulstore.af',
      name: 'Ahmad Karimi',
      role: 'OWNER',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant2.id, email: 'admin@heratmarket.af' } },
    update: {},
    create: {
      tenantId: tenant2.id,
      email: 'admin@heratmarket.af',
      name: 'Fatima Hosseini',
      role: 'OWNER',
    },
  });

  // Create products for tenant 1
  await prisma.product.upsert({
    where: { tenantId_sku: { tenantId: tenant1.id, sku: 'KBL-001' } },
    update: {},
    create: {
      tenantId: tenant1.id,
      sku: 'KBL-001',
      name: 'Afghan Saffron (1g)',
      description: 'Premium quality Afghan saffron from Herat province',
      price: 450,
      currency: 'AFN',
      stock: 200,
      status: 'ACTIVE',
    },
  });

  await prisma.product.upsert({
    where: { tenantId_sku: { tenantId: tenant1.id, sku: 'KBL-002' } },
    update: {},
    create: {
      tenantId: tenant1.id,
      sku: 'KBL-002',
      name: 'Dried Fruits Mix (500g)',
      description: 'Assorted Afghan dried fruits including almonds, raisins, and figs',
      price: 320,
      currency: 'AFN',
      stock: 150,
      status: 'ACTIVE',
    },
  });

  // Create products for tenant 2
  await prisma.product.upsert({
    where: { tenantId_sku: { tenantId: tenant2.id, sku: 'HRT-001' } },
    update: {},
    create: {
      tenantId: tenant2.id,
      sku: 'HRT-001',
      name: 'Handwoven Carpet (2x3m)',
      description: 'Traditional Herati handwoven carpet with geometric patterns',
      price: 25000,
      currency: 'AFN',
      stock: 10,
      status: 'ACTIVE',
    },
  });

  console.log('✅ Seed complete');
  console.log({ tenant1: tenant1.id, tenant2: tenant2.id, user1: user1.id, user2: user2.id });
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
