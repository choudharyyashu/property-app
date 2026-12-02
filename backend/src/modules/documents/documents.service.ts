import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { createReadStream, existsSync, mkdirSync, unlinkSync } from 'fs';
import { join } from 'path';
import { PrismaService } from '../../database/prisma.service';
import { CreateDocumentDto, UploadDocumentDto } from './dto/document.dto';

export interface UploadedMulterFile {
  originalname: string;
  filename: string;
  mimetype: string;
  size: number;
}

export const DOCUMENTS_UPLOAD_DIR = join(process.cwd(), 'uploads', 'documents');

export function ensureDocumentsUploadDir(): void {
  if (!existsSync(DOCUMENTS_UPLOAD_DIR)) {
    mkdirSync(DOCUMENTS_UPLOAD_DIR, { recursive: true });
  }
}

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId?: string, user?: { id?: string; role?: string }) {
    const where: Prisma.StoredDocumentWhereInput = {};
    if (companyId) {
      where.companyId = companyId;
    }

    if (user?.role?.toUpperCase() === 'TENANT' && user.id) {
      where.OR = [
        { tenant: { userId: user.id } },
        { lease: { tenant: { userId: user.id } } },
        { uploadedByUserId: user.id },
        { category: { in: ['Policy', 'Policies', 'Notice', 'Notices'] } },
      ];
    }

    return this.prisma.storedDocument.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  private async validateDocumentRefs(
    companyId: string,
    refs: { propertyId?: string; tenantId?: string; leaseId?: string },
  ) {
    if (refs.propertyId) {
      const prop = await this.prisma.property.findFirst({
        where: { id: refs.propertyId, companyId },
        select: { id: true },
      });
      if (!prop) throw new NotFoundException('Referenced property not found in company');
    }
    if (refs.tenantId) {
      const tenant = await this.prisma.tenant.findFirst({
        where: {
          id: refs.tenantId,
          OR: [
            { companyId },
            { user: { companyId } },
            { leases: { some: { unit: { property: { companyId } } } } },
          ],
        },
        select: { id: true },
      });
      if (!tenant) throw new NotFoundException('Referenced tenant not found in company');
    }
    if (refs.leaseId) {
      const lease = await this.prisma.lease.findFirst({
        where: { id: refs.leaseId, unit: { property: { companyId } } },
        select: { id: true },
      });
      if (!lease) throw new NotFoundException('Referenced lease not found in company');
    }
  }

  async create(dto: CreateDocumentDto, uploadedByUserId?: string) {
    if (!dto.companyId) {
      throw new ForbiddenException('Verified company context is required to upload a document');
    }
    await this.validateDocumentRefs(dto.companyId, dto);

    return this.prisma.storedDocument.create({
      data: {
        companyId: dto.companyId,
        propertyId: dto.propertyId || null,
        tenantId: dto.tenantId || null,
        leaseId: dto.leaseId || null,
        uploadedByUserId: uploadedByUserId || null,
        name: dto.name,
        category: dto.category,
        propertyName: dto.propertyName || null,
        fileUrl: dto.fileUrl,
        fileSize: dto.fileSize,
      },
    });
  }

  async uploadFile(
    file: UploadedMulterFile,
    dto: UploadDocumentDto,
    companyId?: string,
    uploadedByUserId?: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException('Verified company context is required to upload a document');
    }
    if (!file) {
      throw new BadRequestException('A file is required');
    }
    await this.validateDocumentRefs(companyId, dto);

    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const formattedSize = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

    const created = await this.prisma.storedDocument.create({
      data: {
        companyId,
        propertyId: dto.propertyId || null,
        tenantId: dto.tenantId || null,
        leaseId: dto.leaseId || null,
        uploadedByUserId: uploadedByUserId || null,
        name: dto.name?.trim() || file.originalname,
        category: dto.category?.trim() || 'General',
        propertyName: dto.propertyName || null,
        fileUrl: '',
        storageKey: file.filename,
        mimeType: file.mimetype || 'application/pdf',
        fileSize: formattedSize,
      },
    });

    return this.prisma.storedDocument.update({
      where: { id: created.id },
      data: { fileUrl: `/api/v1/documents/${created.id}/download` },
    });
  }

  async getDownloadStream(
    id: string,
    companyId?: string,
    user?: { id?: string; role?: string },
  ) {
    const doc = await this.prisma.storedDocument.findFirst({
      where: companyId ? { id, companyId } : { id },
      include: {
        tenant: { select: { userId: true } },
        lease: { include: { tenant: { select: { userId: true } } } },
      },
    });
    if (!doc) {
      throw new NotFoundException('Document not found');
    }

    if (user?.role?.toUpperCase() === 'TENANT' && user.id) {
      const isOwner =
        doc.tenant?.userId === user.id ||
        doc.lease?.tenant?.userId === user.id ||
        doc.uploadedByUserId === user.id ||
        ['Policy', 'Policies', 'Notice', 'Notices'].includes(doc.category);
      if (!isOwner) {
        throw new ForbiddenException('You do not have permission to access this document');
      }
    }

    if (!doc.storageKey) {
      throw new NotFoundException('No binary file is stored for this document');
    }

    const filePath = join(DOCUMENTS_UPLOAD_DIR, doc.storageKey);
    if (!existsSync(filePath)) {
      throw new NotFoundException('Stored file not found on disk');
    }

    return {
      stream: createReadStream(filePath),
      filename: doc.name,
      mimeType: doc.mimeType || 'application/pdf',
    };
  }

  async remove(id: string, companyId?: string) {
    const existing = await this.prisma.storedDocument.findFirst({
      where: companyId ? { id, companyId } : { id },
    });
    if (!existing) throw new NotFoundException('Document not found');

    if (existing.storageKey) {
      const filePath = join(DOCUMENTS_UPLOAD_DIR, existing.storageKey);
      if (existsSync(filePath)) {
        try {
          unlinkSync(filePath);
        } catch {
          // Ignore disk cleanup failure if file was already removed
        }
      }
    }

    await this.prisma.storedDocument.delete({ where: { id } });
    return { deleted: true, id };
  }
}
