import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CommunicationsService } from './communications.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CompanyScopeGuard } from '../../common/guards/company-scope.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  CreateBroadcastDto,
  CreateConversationDto,
  SendMessageDto,
} from './dto/communications.dto';

@UseGuards(JwtAuthGuard, CompanyScopeGuard)
@Controller('communications')
export class CommunicationsController {
  constructor(private readonly communicationsService: CommunicationsService) {}

  private resolveCompanyId(
    user?: { role?: string; companyId?: string | null },
    requestedCompanyId?: string,
  ): string | undefined {
    if (user?.role?.toUpperCase() === 'SUPER_ADMIN') {
      return requestedCompanyId || user?.companyId || undefined;
    }
    return user?.companyId || undefined;
  }

  @Get()
  getHubData(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    return this.communicationsService.getHubData(
      this.resolveCompanyId(user, companyId),
      user?.role,
      user?.id,
    );
  }

  @Post('conversations')
  createConversation(
    @Body() body: CreateConversationDto,
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { role?: string; companyId?: string | null },
  ) {
    return this.communicationsService.createConversation(
      this.resolveCompanyId(user, companyId),
      body,
    );
  }

  @Post('conversations/:id/messages')
  sendMessage(
    @Param('id') id: string,
    @Body() body: SendMessageDto,
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    return this.communicationsService.sendMessage(
      this.resolveCompanyId(user, companyId),
      id,
      body,
      user?.id,
    );
  }

  @Patch('conversations/:id/read')
  markAsRead(
    @Param('id') id: string,
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { role?: string; companyId?: string | null },
  ) {
    return this.communicationsService.markConversationRead(
      this.resolveCompanyId(user, companyId),
      id,
    );
  }

  @Post('broadcasts')
  createBroadcast(
    @Body() body: CreateBroadcastDto,
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { role?: string; companyId?: string | null },
  ) {
    return this.communicationsService.createBroadcast(
      this.resolveCompanyId(user, companyId),
      body,
    );
  }
}
