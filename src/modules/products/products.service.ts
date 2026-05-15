import { getTenantPrisma } from '../../prisma/client.js';
import type { CreateProductInput, UpdateProductInput, ListProductsQuery } from './products.schema.js';

export class ProductService {
  private db;

  constructor(tenantId: string) {
    this.db = getTenantPrisma(tenantId);
  }

  async list(query: ListProductsQuery) {
    const { page, limit, status } = query;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.db.product.findMany({
        where: status ? { status } : {},
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.db.product.count({
        where: status ? { status } : {},
      }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getById(id: string) {
    return this.db.product.findFirst({ where: { id } });
  }

  async create(data: CreateProductInput) {
    return this.db.product.create({ data: data as any });
  }

  async update(id: string, data: UpdateProductInput) {
    return this.db.product.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.db.product.delete({ where: { id } });
  }
}
