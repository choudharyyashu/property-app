import { Controller, Get, Put, Body, Query, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  getSettings(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { companyId?: string | null },
  ) {
    return this.settingsService.getForCompany(companyId || user?.companyId || undefined);
  }

  @Put()
  updateSettings(
    @Body()
    body: {
      lateFeeType?: string;
      lateFeeAmount?: number;
      gracePeriodDays?: number;
      mgmtFeePct?: number;
    },
    @CurrentUser() user?: { companyId?: string | null },
  ) {
    return this.settingsService.updateForCompany(user?.companyId || undefined, body);
  }
}
