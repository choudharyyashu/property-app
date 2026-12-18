import { Controller, Get, Post, Patch, Put, Delete, Body, Query, Param, Headers, Req, UseGuards, BadRequestException } from '@nestjs/common';
import type { Request } from 'express';
import { BillingService } from './billing.service';
import {
  CashPaymentRequestDto,
  CreateInvoiceDto,
  CreateRazorpayOrderDto,
  QuotePaymentDto,
  RecordPaymentDto,
  UpdateInvoiceDto,
  UpsertGatewayConfigDto,
  VerifyRazorpayPaymentDto,
} from './dto/billing.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CompanyScopeGuard } from '../../common/guards/company-scope.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';

@UseGuards(JwtAuthGuard, CompanyScopeGuard, RolesGuard)
@Controller()
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  private resolveCompanyId(
    user?: { role?: string; companyId?: string | null },
    requestedCompanyId?: string,
  ): string | undefined {
    if (user?.role?.toUpperCase() === 'SUPER_ADMIN') {
      return requestedCompanyId;
    }
    return user?.companyId || undefined;
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER', 'TENANT')
  @Get('invoices')
  findAllInvoices(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const tenantUserId = role === 'TENANT' ? user?.id : undefined;
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    return this.billingService.findAllInvoices(
      this.resolveCompanyId(user, companyId),
      tenantUserId,
      managerId,
      ownerId,
    );
  }

  @Roles('PROPERTY_MANAGER')
  @Post('invoices')
  createInvoice(
    @Body() body: CreateInvoiceDto,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const managerId = user?.role?.toUpperCase() === 'PROPERTY_MANAGER' ? user?.id : undefined;
    return this.billingService.createInvoice(body, this.resolveCompanyId(user), managerId);
  }

  @Roles('PROPERTY_MANAGER')
  @Get('invoices/:id/late-fee-preview')
  previewLateFee(
    @Param('id') id: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const managerId = user?.role?.toUpperCase() === 'PROPERTY_MANAGER' ? user?.id : undefined;
    return this.billingService.previewLateFee(id, this.resolveCompanyId(user), managerId);
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER', 'TENANT')
  @Get('payments')
  findAllPayments(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const role = user?.role?.toUpperCase();
    const tenantUserId = role === 'TENANT' ? user?.id : undefined;
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    return this.billingService.findAllPayments(
      this.resolveCompanyId(user, companyId),
      tenantUserId,
      managerId,
      ownerId,
      startDate,
      endDate,
    );
  }

  @Roles('PROPERTY_MANAGER', 'TENANT')
  @Post('payments/quote')
  quotePayment(@Body() body: QuotePaymentDto) {
    return this.billingService.quotePayment(body.amount, body.method);
  }

  @Roles('PROPERTY_MANAGER')
  @Post('payments')
  recordPayment(
    @Body() body: RecordPaymentDto,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const tenantUserId = role === 'TENANT' ? user?.id : undefined;
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    return this.billingService.recordPayment(
      body,
      this.resolveCompanyId(user),
      tenantUserId,
      managerId,
      role,
    );
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER')
  @Get('billing/owner-summary')
  getOwnerSummary(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    return this.billingService.getOwnerFinancialSummary(
      this.resolveCompanyId(user, companyId),
      ownerId,
      managerId,
    );
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER')
  @Get('billing/dashboard')
  getDashboardStats(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    return this.billingService.getDashboardStats(
      this.resolveCompanyId(user, companyId),
      managerId,
      ownerId,
    );
  }

  @Roles('SUPER_ADMIN')
  @Get('billing/superadmin-summary')
  getSuperAdminSummary(@CurrentUser() user?: { role?: string }) {
    return this.billingService.getSuperAdminSummary(user?.role);
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER')
  @Get('billing/audit-ledger')
  getAuditLedger(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    return this.billingService.getAuditLedger(
      this.resolveCompanyId(user, companyId),
      managerId,
      ownerId,
    );
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER')
  @Get('billing/monthly-rent')
  getMonthlyRentSummary(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    return this.billingService.getMonthlyRentSummary(
      this.resolveCompanyId(user, companyId),
      managerId,
      ownerId,
    );
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER')
  @Get('billing/monthly-expenses')
  getMonthlyExpensesSummary(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    return this.billingService.getMonthlyExpensesSummary(
      this.resolveCompanyId(user, companyId),
      managerId,
      ownerId,
    );
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER', 'TENANT')
  @Get('invoices/:id')
  getInvoice(
    @Param('id') id: string,
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const tenantUserId = role === 'TENANT' ? user?.id : undefined;
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    return this.billingService.getInvoice(
      id,
      this.resolveCompanyId(user, companyId),
      tenantUserId,
      managerId,
      ownerId,
    );
  }

  @Roles('PROPERTY_MANAGER')
  @Patch('invoices/:id')
  updateInvoice(
    @Param('id') id: string,
    @Body() body: UpdateInvoiceDto,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const managerId = user?.role?.toUpperCase() === 'PROPERTY_MANAGER' ? user?.id : undefined;
    return this.billingService.updateInvoice(id, body, this.resolveCompanyId(user), managerId);
  }

  @Roles('PROPERTY_MANAGER')
  @Delete('invoices/:id')
  deleteInvoice(
    @Param('id') id: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const managerId = user?.role?.toUpperCase() === 'PROPERTY_MANAGER' ? user?.id : undefined;
    return this.billingService.deleteInvoice(id, this.resolveCompanyId(user), managerId);
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER')
  @Get('payments/gateway-config')
  getGatewayConfig(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    return this.billingService.getGatewayConfig(this.resolveCompanyId(user, companyId), user);
  }

  @Roles('PROPERTY_MANAGER', 'OWNER')
  @Put('payments/gateway-config')
  upsertGatewayConfig(
    @Body() dto: UpsertGatewayConfigDto,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    return this.billingService.upsertGatewayConfig(dto, this.resolveCompanyId(user), user);
  }

  @Roles('PROPERTY_MANAGER', 'TENANT')
  @Get('payments/checkout-availability')
  getCheckoutAvailability(
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    return this.billingService.getCheckoutAvailability(this.resolveCompanyId(user), user);
  }

  @Roles('PROPERTY_MANAGER', 'TENANT')
  @Post('payments/razorpay/order')
  createRazorpayOrder(
    @Body() dto: CreateRazorpayOrderDto,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    return this.billingService.createRazorpayOrder(dto, this.resolveCompanyId(user), user);
  }

  @Roles('PROPERTY_MANAGER', 'TENANT')
  @Post('payments/razorpay/verify')
  verifyRazorpayPayment(
    @Body() dto: VerifyRazorpayPaymentDto,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    return this.billingService.verifyRazorpayPayment(dto, this.resolveCompanyId(user), user);
  }

  @Public()
  @Post('payments/webhooks/razorpay')
  handleRazorpayWebhook(
    @Headers('x-razorpay-signature') signature: string,
    @Body() payload: Record<string, any>,
    @Req() req: Request & { rawBody?: Buffer },
  ) {
    if (!req.rawBody || !Buffer.isBuffer(req.rawBody)) {
      throw new BadRequestException('Missing raw request body for Razorpay webhook verification');
    }
    const rawBody = req.rawBody.toString('utf8');
    return this.billingService.handleRazorpayWebhook(rawBody, signature || '', payload);
  }

  @Roles('TENANT')
  @Post('payments/cash-request')
  createCashPaymentRequest(
    @Body() dto: CashPaymentRequestDto,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    return this.billingService.createCashPaymentRequest(dto, this.resolveCompanyId(user), user);
  }

  @Roles('PROPERTY_MANAGER', 'OWNER')
  @Patch('payments/:id/confirm-cash')
  confirmCashPayment(
    @Param('id') id: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    return this.billingService.confirmCashPayment(id, this.resolveCompanyId(user), managerId, ownerId);
  }

  @Roles('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER', 'TENANT')
  @Get('payments/:id')
  getPayment(
    @Param('id') id: string,
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { id?: string; role?: string; companyId?: string | null },
  ) {
    const role = user?.role?.toUpperCase();
    const tenantUserId = role === 'TENANT' ? user?.id : undefined;
    const managerId = role === 'PROPERTY_MANAGER' ? user?.id : undefined;
    const ownerId = role === 'OWNER' ? user?.id : undefined;
    return this.billingService.getPayment(
      id,
      this.resolveCompanyId(user, companyId),
      tenantUserId,
      managerId,
      ownerId,
    );
  }
}
