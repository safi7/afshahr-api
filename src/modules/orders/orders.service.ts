import { getTenantPrisma } from '../../prisma/client.js';
import type { CreateOrderInput, ListOrdersQuery } from './orders.schema.js';

export class OrderService {
  private db;

  constructor(tenantId: string) {
    this.db = getTenantPrisma(tenantId);
  }

  async list(query: ListOrdersQuery) {
    const { page, limit, status, userId } = query;
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};

    if (status) where.status = status;
    if (userId) where.userId = userId;

    const [items, total] = await Promise.all([
      this.db.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: { include: { product: { select: { id: true, name: true, sku: true } } } },
          user: { select: { id: true, email: true, name: true } },
        },
      }),
      this.db.order.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getById(id: string) {
    return this.db.order.findFirst({
      where: { id },
      include: {
        items: { include: { product: { select: { id: true, name: true, sku: true, price: true } } } },
        user: { select: { id: true, email: true, name: true } },
      },
    });
  }

  async create(data: CreateOrderInput) {
    const totalAmount = data.items.reduce(
      (sum: number, item: { unitPrice: number; quantity: number }) =>
        sum + item.unitPrice * item.quantity,
      0
    );

    return this.db.order.create({
      data: {
        userId: data.userId,
        totalAmount,
        currency: data.currency ?? 'AFN',
        notes: data.notes,
        items: {
          create: data.items.map((item: { productId: string; quantity: number; unitPrice: number }) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      } as any,
      include: {
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });
  }

  async updateStatus(id: string, status: string) {
    return this.db.order.update({
      where: { id },
      data: { status: status as any },
      include: {
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });
  }

  async cancel(id: string) {
    return this.db.order.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
  }
}
