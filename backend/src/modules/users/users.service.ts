import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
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
    data: { fullName?: string; phone?: string; email?: string },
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
      },
      include: {
        company: true,
        tenantProfile: true,
      },
    });

    const { passwordHash: _passwordHash, ...result } = updated;
    return result as unknown as Omit<User, 'passwordHash'>;
  }
}
