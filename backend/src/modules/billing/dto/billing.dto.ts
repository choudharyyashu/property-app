import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

export class CreateInvoiceDto {
  @IsString()
  @IsNotEmpty({ message: 'leaseId is required' })
  leaseId!: string;

  @IsString()
  @IsOptional()
  invoiceNo?: string;

  @IsNumber()
  @IsPositive({ message: 'Invoice amount must be greater than zero' })
  amount!: number;

  @IsDateString({}, { message: 'dueDate must be a valid ISO date string' })
  dueDate!: string;
}

export class UpdateInvoiceDto {
  @IsNumber()
  @IsPositive({ message: 'Invoice amount must be greater than zero' })
  @IsOptional()
  amount?: number;

  @IsDateString({}, { message: 'dueDate must be a valid ISO date string' })
  @IsOptional()
  dueDate?: string;

  @IsEnum(PaymentStatus)
  @IsOptional()
  status?: PaymentStatus;
}

export class QuotePaymentDto {
  @IsNumber()
  @IsPositive({ message: 'Payment amount must be greater than zero' })
  amount!: number;

  @IsEnum(PaymentMethod)
  @IsOptional()
  method?: PaymentMethod;
}

export class RecordPaymentDto {
  @IsString()
  @IsNotEmpty({ message: 'tenantId is required' })
  tenantId!: string;

  @IsString()
  @IsOptional()
  invoiceId?: string;

  @IsNumber()
  @IsPositive({ message: 'Payment amount must be greater than zero' })
  amount!: number;

  @IsEnum(PaymentMethod)
  @IsOptional()
  method?: PaymentMethod;

  @IsString()
  @IsOptional()
  referenceNo?: string;
}

export class UpsertGatewayConfigDto {
  @IsString()
  @IsOptional()
  ownerId?: string;

  @IsString()
  @IsNotEmpty({ message: 'Razorpay Key ID is required' })
  keyId!: string;

  @IsString()
  @IsOptional()
  keySecret?: string;

  @IsString()
  @IsOptional()
  webhookSecret?: string;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsOptional()
  isEnabled?: boolean;
}

export class CreateRazorpayOrderDto {
  @IsString()
  @IsOptional()
  tenantId?: string;

  @IsString()
  @IsOptional()
  invoiceId?: string;

  @IsNumber()
  @IsPositive({ message: 'Payment amount must be greater than zero' })
  amount!: number;

  @IsString()
  @IsOptional()
  currency?: string;
}

export class VerifyRazorpayPaymentDto {
  @IsString()
  @IsNotEmpty()
  razorpayOrderId!: string;

  @IsString()
  @IsNotEmpty()
  razorpayPaymentId!: string;

  @IsString()
  @IsNotEmpty()
  razorpaySignature!: string;
}

export class CashPaymentRequestDto {
  @IsString()
  @IsOptional()
  invoiceId?: string;

  @IsNumber()
  @IsPositive({ message: 'Payment amount must be greater than zero' })
  amount!: number;

  @IsString()
  @IsOptional()
  referenceNo?: string;
}
