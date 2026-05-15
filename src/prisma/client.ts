import { PrismaClient } from '@prisma/client';

const basePrisma = new PrismaClient();

// Models that are tenant-scoped
const TENANT_MODELS = ['User', 'Product', 'Order', 'OrderItem'];

function isTenantModel(model: string | undefined): boolean {
  return !!model && TENANT_MODELS.includes(model);
}

export function getTenantPrisma(tenantId: string) {
  return basePrisma.$extends({
    query: {
      $allModels: {
        async findMany({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...args.where, tenantId };
          }
          return query(args);
        },
        async findFirst({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...args.where, tenantId };
          }
          return query(args);
        },
        async findUnique({ args, query }) {
          return query(args);
        },
        async create({ model, args, query }) {
          if (isTenantModel(model)) {
            (args.data as any).tenantId = tenantId;
          }
          return query(args);
        },
        async update({ model, args, query }) {
          if (isTenantModel(model)) {
            (args.where as any).tenantId = tenantId;
          }
          return query(args);
        },
        async delete({ model, args, query }) {
          if (isTenantModel(model)) {
            (args.where as any).tenantId = tenantId;
          }
          return query(args);
        },
        async count({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...args.where, tenantId };
          }
          return query(args);
        },
      },
    },
  });
}

export { basePrisma };
