import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { basePrisma } from '../../prisma/client.js';
import { env } from '../../config/env.js';
import type {
  LoginInput,
  CreateAdminInput,
  UpdateAdminInput,
  VerifyTenantInput,
  ListAdminsQuery,
} from './crm.schema.js';
import type { AdminTokenPayload } from '../../middlewares/admin-auth.js';

const SALT_ROUNDS = 12;

export class CrmService {
  // --- Auth ---

  async login(data: LoginInput) {
    const admin = await basePrisma.adminUser.findUnique({
      where: { email: data.email },
    });

    if (!admin || !admin.isActive) return null;

    const valid = await bcrypt.compare(data.password, admin.password);
    if (!valid) return null;

    // Update last login
    await basePrisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLogin: new Date() },
    });

    const payload: AdminTokenPayload = {
      id: admin.id,
      email: admin.email,
      role: admin.role,
    };

    const token = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as string,
    } as jwt.SignOptions);

    return {
      token,
      admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
    };
  }

  // --- Admin CRUD ---

  async listAdmins(query: ListAdminsQuery) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      basePrisma.adminUser.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, email: true, name: true, role: true, isActive: true, lastLogin: true, createdAt: true },
      }),
      basePrisma.adminUser.count(),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getAdminById(id: string) {
    return basePrisma.adminUser.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, role: true, isActive: true, lastLogin: true, createdAt: true },
    });
  }

  async createAdmin(data: CreateAdminInput) {
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

    return basePrisma.adminUser.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role,
      },
      select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
    });
  }

  async updateAdmin(id: string, data: UpdateAdminInput) {
    return basePrisma.adminUser.update({
      where: { id },
      data,
      select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
    });
  }

  async deleteAdmin(id: string) {
    return basePrisma.adminUser.delete({ where: { id } });
  }

  // --- Tenant Verification ---

  async verifyTenant(tenantId: string, data: VerifyTenantInput) {
    return basePrisma.tenant.update({
      where: { id: tenantId },
      data: { status: data.status },
    });
  }

  async listPendingTenants(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      basePrisma.tenant.findMany({
        where: { status: 'PENDING' },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { users: true } } },
      }),
      basePrisma.tenant.count({ where: { status: 'PENDING' } }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
