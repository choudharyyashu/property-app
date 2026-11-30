import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { PaymentMethod } from '@prisma/client';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller()
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('invoices')
  findAllInvoices(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { role?: string; companyId?: string | null },
  ) {
    const scopedCompanyId =
      companyId || (user?.role === 'SUPER_ADMIN' ? undefined : user?.companyId || undefined);
    return this.billingService.findAllInvoices(scopedCompanyId);
  }

  @Post('invoices')
  createInvoice(
    @Body() body: { leaseId: string; invoiceNo?: string; amount: number; dueDate: string },
  ) {
    return this.billingService.createInvoice(body);
  }

  @Get('payments')
  findAllPayments(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { role?: string; companyId?: string | null },
  ) {
    const scopedCompanyId =
      companyId || (user?.role === 'SUPER_ADMIN' ? undefined : user?.companyId || undefined);
    return this.billingService.findAllPayments(scopedCompanyId);
  }

  @Post('payments')
  recordPayment(
    @Body()
    body: {
      tenantId: string;
      invoiceId?: string;
      amount: number;
      method?: PaymentMethod;
      referenceNo?: string;
    },
  ) {
    return this.billingService.recordPayment(body);
  }
}
