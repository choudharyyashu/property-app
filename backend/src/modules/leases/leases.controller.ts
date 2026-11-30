import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LeaseStatus } from '@prisma/client';
import { LeasesService } from './leases.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('leases')
export class LeasesController {
  constructor(private readonly leasesService: LeasesService) {}

  @Get()
  findAll(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { role?: string; companyId?: string | null },
  ) {
    const scopedCompanyId =
      companyId || (user?.role === 'SUPER_ADMIN' ? undefined : user?.companyId || undefined);
    return this.leasesService.findAll(scopedCompanyId);
  }

  @Post()
  create(
    @Body()
    body: {
      unitId: string;
      tenantId: string;
      startDate: string;
      endDate: string;
      monthlyRent: number;
      securityDeposit?: number;
    },
  ) {
    return this.leasesService.create(body);
  }

  @Patch(':id')
  updateStatus(@Param('id') id: string, @Body('status') status: LeaseStatus) {
    return this.leasesService.updateStatus(id, status);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.leasesService.remove(id);
  }
}
