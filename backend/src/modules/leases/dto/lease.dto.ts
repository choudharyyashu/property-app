import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { LeaseStatus } from '@prisma/client';

export class CreateLeaseDto {
  @IsString()
  unitId!: string;

  @IsString()
  tenantId!: string;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsNumber()
  @Min(0)
  monthlyRent!: number;

  @IsNumber()
  @Min(0)
  securityDeposit!: number;
}

export class UpdateLeaseStatusDto {
  @IsEnum(LeaseStatus)
  status!: LeaseStatus;
}
