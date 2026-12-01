import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('invoices')
  async findAllInvoices() {
    return this.billingService.findAllInvoices();
  }

  @Post('invoices')
  @HttpCode(HttpStatus.CREATED)
  async createInvoice(@Body() createInvoiceDto: CreateInvoiceDto) {
    return this.billingService.createInvoice(createInvoiceDto);
  }

  @Patch('invoices/:id')
  async updateInvoice(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateInvoiceDto>,
  ) {
    return this.billingService.updateInvoice(id, updateDto);
  }

  @Delete('invoices/:id')
  async deleteInvoice(@Param('id') id: string) {
    return this.billingService.deleteInvoice(id);
  }

  @Get('payments')
  async findAllPayments() {
    return this.billingService.findAllPayments();
  }

  @Post('payments')
  @HttpCode(HttpStatus.CREATED)
  async recordPayment(@Body() createPaymentDto: CreatePaymentDto) {
    return this.billingService.recordPayment(createPaymentDto);
  }
}
