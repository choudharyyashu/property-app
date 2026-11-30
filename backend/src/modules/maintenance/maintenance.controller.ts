import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MaintenanceCategory, MaintenanceStatus, PriorityLevel } from '@prisma/client';
import { MaintenanceService } from './maintenance.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Get()
  findAll(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { role?: string; companyId?: string | null },
  ) {
    const scopedCompanyId =
      companyId || (user?.role === 'SUPER_ADMIN' ? undefined : user?.companyId || undefined);
    return this.maintenanceService.findAll(scopedCompanyId);
  }

  @Post()
  create(
    @Body()
    body: {
      propertyId: string;
      tenantId?: string;
      title: string;
      category?: MaintenanceCategory;
      priority?: PriorityLevel;
      estimatedCost?: number;
      description: string;
    },
  ) {
    return this.maintenanceService.create(body);
  }

  @Patch(':id')
  updateStatus(@Param('id') id: string, @Body('status') status: MaintenanceStatus) {
    return this.maintenanceService.updateStatus(id, status);
  }

  @Post(':id/work-orders')
  dispatchWorkOrder(
    @Param('id') id: string,
    @Body() body: { assignedUserId?: string; instructions?: string; scheduledDate?: string },
  ) {
    return this.maintenanceService.dispatchWorkOrder(id, body);
  }
}
