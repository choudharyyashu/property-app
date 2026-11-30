import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  findAll(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { role?: string; companyId?: string | null },
  ) {
    const scopedCompanyId =
      companyId || (user?.role === 'SUPER_ADMIN' ? undefined : user?.companyId || undefined);
    return this.documentsService.findAll(scopedCompanyId);
  }

  @Post()
  create(
    @Body()
    body: {
      companyId?: string;
      name: string;
      category: string;
      propertyName?: string;
      fileUrl: string;
      fileSize: string;
    },
    @CurrentUser() user?: { companyId?: string | null },
  ) {
    return this.documentsService.create({
      ...body,
      companyId: body.companyId || user?.companyId || undefined,
    });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.documentsService.remove(id);
  }
}
