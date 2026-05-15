import { basePrisma } from '../../prisma/client.js';
import type { CreateTenantInput, UpdateTenantInput, ListTenantsQuery } from './tenants.schema.js';

export class TenantService {
  async list(query: ListTenantsQuery) {
    const { page, limit, isActive } = query;
    const skip = (page - 1) * limit;
    const where = isActive !== undefined ? { isActive } : {};

    const [items, total] = await Promise.all([
      basePrisma.tenant.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { users: true, products: true, orders: true } } },
      }),
      basePrisma.tenant.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getById(id: string) {
    return basePrisma.tenant.findUnique({
      where: { id },
      include: { _count: { select: { users: true, products: true, orders: true } } },
    });
  }

  async getBySubdomain(subdomain: string) {
    return basePrisma.tenant.findUnique({ where: { subdomain } });
  }

  async create(data: CreateTenantInput) {
    return basePrisma.tenant.create({ data });
  }

  async update(id: string, data: UpdateTenantInput) {
    return basePrisma.tenant.update({ where: { id }, data });
  }

  async delete(id: string) {
    return basePrisma.tenant.delete({ where: { id } });
  }
}
