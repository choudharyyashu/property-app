import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId?: string) {
    return this.prisma.storedDocument.findMany({
      where: companyId ? { companyId } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: {
    companyId?: string;
    name: string;
    category: string;
    propertyName?: string;
    fileUrl: string;
    fileSize: string;
  }) {
    let companyId = dto.companyId;
    if (!companyId) {
      const defaultCompany = await this.prisma.company.findFirst();
      if (!defaultCompany) throw new NotFoundException('No company found');
      companyId = defaultCompany.id;
    }

    return this.prisma.storedDocument.create({
      data: {
        companyId,
        name: dto.name,
        category: dto.category,
        propertyName: dto.propertyName || null,
        fileUrl: dto.fileUrl,
        fileSize: dto.fileSize,
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.storedDocument.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Document not found');
    await this.prisma.storedDocument.delete({ where: { id } });
    return { deleted: true, id };
  }
}
