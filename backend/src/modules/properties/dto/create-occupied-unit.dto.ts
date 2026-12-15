import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { CreateUnitDto } from './create-unit.dto';

export class CreateOccupiedUnitDto extends CreateUnitDto {
  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  phone!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsDateString()
  leaseStart!: string;

  @IsDateString()
  leaseEnd!: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  securityDeposit?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  openingBalance?: number;
}
