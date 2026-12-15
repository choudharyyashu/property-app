import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  IsEnum,
  IsInt,
  Max,
  Min,
} from 'class-validator';
import { UnitStatus } from '@prisma/client';

export class CreateUnitDto {
  @IsString()
  @IsNotEmpty({ message: 'Unit number is required' })
  unitNumber!: string;

  @IsInt()
  @IsOptional()
  @Min(0)
  floor?: number;

  @IsInt()
  @IsOptional()
  @Min(1)
  @Max(28)
  rentDueDay?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  bedrooms?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  bathrooms?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  sqft?: number;

  @IsNumber()
  @IsNotEmpty({ message: 'Rent amount is required' })
  @Min(0.01)
  rentAmount!: number;

  @IsEnum(UnitStatus)
  @IsOptional()
  status?: UnitStatus;
}
