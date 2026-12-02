import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../database/prisma.service';
import { User, UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
  }

  async findById(id: string): Promise<Omit<User, 'passwordHash'> | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        company: true,
        tenantProfile: true,
      },
    });

    if (!user) {
      return null;
    }

    const { passwordHash: _passwordHash, ...result } = user;
    return result as unknown as Omit<User, 'passwordHash'>;
  }

  async create(data: {
    email: string;
    passwordHash: string;
    fullName: string;
    phone?: string;
    role?: UserRole;
    companyId?: string;
  }): Promise<User> {
    return this.prisma.user.create({
      data: {
        email: data.email.toLowerCase().trim(),
        passwordHash: data.passwordHash,
        fullName: data.fullName,
        phone: data.phone,
        role: data.role || UserRole.PROPERTY_MANAGER,
        companyId: data.companyId,
      },
    });
  }

  async updateProfile(
    id: string,
    data: {
      fullName?: string;
      phone?: string;
      email?: string;
      entityName?: string;
      taxId?: string;
      payoutBankAccount?: string;
    },
  ): Promise<Omit<User, 'passwordHash'>> {
    let normalizedEmail: string | undefined;
    if (data.email !== undefined) {
      normalizedEmail = data.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new BadRequestException('Please enter a valid email address');
      }
      const existing = await this.prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Email address is already in use by another account');
      }
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        ...(data.fullName !== undefined ? { fullName: data.fullName.trim() } : {}),
        ...(data.phone !== undefined ? { phone: data.phone.trim() } : {}),
        ...(normalizedEmail !== undefined ? { email: normalizedEmail } : {}),
        ...(data.entityName !== undefined ? { entityName: data.entityName.trim() } : {}),
        ...(data.taxId !== undefined ? { taxId: data.taxId.trim() } : {}),
        ...(data.payoutBankAccount !== undefined ? { payoutBankAccount: data.payoutBankAccount.trim() } : {}),
      },
      include: {
        company: true,
        tenantProfile: true,
      },
    });

    const { passwordHash: _passwordHash, ...result } = updated;
    return result as unknown as Omit<User, 'passwordHash'>;
  }

  private mapRoleInput(role?: string): UserRole {
    const r = (role || '').toUpperCase();
    if (r.includes('COLLECTION')) return UserRole.COLLECTION;
    if (r.includes('ADMIN') && !r.includes('SUPER')) return UserRole.ADMIN;
    if (r.includes('OWNER')) return UserRole.OWNER;
    if (r.includes('TENANT')) return UserRole.TENANT;
    if (r.includes('MAINTENANCE') || r.includes('INSPECTION') || r.includes('STAFF')) {
      return UserRole.STAFF;
    }
    return UserRole.PROPERTY_MANAGER;
  }

  private formatRoleLabel(role: UserRole): string {
    switch (role) {
      case UserRole.SUPER_ADMIN:
        return 'Super Admin';
      case UserRole.PROPERTY_MANAGER:
        return 'Property Manager';
      case UserRole.COLLECTION:
        return 'Collection Manager';
      case UserRole.STAFF:
        return 'Maintenance Staff';
      case UserRole.OWNER:
        return 'Owner';
      case UserRole.TENANT:
        return 'Tenant';
      case UserRole.ADMIN:
        return 'Admin';
      default:
        return 'Staff';
    }
  }

  async listForCompany(companyId?: string | null) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }
    const users = await this.prisma.user.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        isVerified: true,
      },
    });
    return users.map((u) => ({
      id: u.id,
      name: u.fullName,
      email: u.email,
      phone: u.phone || '',
      role: this.formatRoleLabel(u.role),
      status: u.isVerified ? 'Active' : 'Suspended',
    }));
  }

  async createForCompany(
    companyId: string | null | undefined,
    dto: { fullName: string; email: string; phone?: string; role?: string; password?: string },
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }
    const normalizedEmail = dto.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new BadRequestException('Please enter a valid email address');
    }
    const existing = await this.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password?.trim() || 'Staff@123', 10);
    const created = await this.prisma.user.create({
      data: {
        companyId,
        fullName: dto.fullName.trim(),
        email: normalizedEmail,
        phone: dto.phone?.trim() || null,
        role: this.mapRoleInput(dto.role),
        passwordHash,
        isVerified: true,
      },
    });

    return {
      id: created.id,
      name: created.fullName,
      email: created.email,
      phone: created.phone || '',
      role: this.formatRoleLabel(created.role),
      status: created.isVerified ? 'Active' : 'Suspended',
    };
  }

  async updateForCompany(
    companyId: string | null | undefined,
    id: string,
    dto: { fullName?: string; email?: string; phone?: string; role?: string },
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }
    const existing = await this.prisma.user.findFirst({ where: { id, companyId } });
    if (!existing) {
      throw new NotFoundException('User not found');
    }

    let normalizedEmail: string | undefined;
    if (dto.email !== undefined) {
      normalizedEmail = dto.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new BadRequestException('Please enter a valid email address');
      }
      const conflict = await this.findByEmail(normalizedEmail);
      if (conflict && conflict.id !== id) {
        throw new ConflictException('A user with this email already exists');
      }
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
        ...(normalizedEmail !== undefined ? { email: normalizedEmail } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone.trim() || null } : {}),
        ...(dto.role !== undefined ? { role: this.mapRoleInput(dto.role) } : {}),
      },
    });

    return {
      id: updated.id,
      name: updated.fullName,
      email: updated.email,
      phone: updated.phone || '',
      role: this.formatRoleLabel(updated.role),
      status: updated.isVerified ? 'Active' : 'Suspended',
    };
  }

  async updateStatusForCompany(
    companyId: string | null | undefined,
    id: string,
    status: 'Active' | 'Suspended' | 'Revoked',
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }
    const existing = await this.prisma.user.findFirst({ where: { id, companyId } });
    if (!existing) {
      throw new NotFoundException('User not found');
    }
    const isVerified = status === 'Active';
    await this.prisma.user.update({
      where: { id },
      data: { isVerified },
    });
    return { id, status };
  }

  async deleteForCompany(
    companyId: string | null | undefined,
    id: string,
    currentUserId?: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required');
    }
    if (currentUserId && id === currentUserId) {
      throw new BadRequestException('You cannot delete your own currently logged-in account');
    }
    const existing = await this.prisma.user.findFirst({ where: { id, companyId } });
    if (!existing) {
      throw new NotFoundException('User not found');
    }
    await this.prisma.user.delete({ where: { id } });
    return { id, deleted: true };
  }
}
