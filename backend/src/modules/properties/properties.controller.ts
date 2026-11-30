import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { CreateUnitDto } from './dto/create-unit.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Get()
  async findAll(
    @Query('companyId') companyId?: string,
    @CurrentUser() user?: { role?: string; companyId?: string | null },
  ) {
    const scopedCompanyId =
      companyId || (user?.role === 'SUPER_ADMIN' ? undefined : user?.companyId || undefined);
    return this.propertiesService.findAll(scopedCompanyId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createPropertyDto: CreatePropertyDto,
    @CurrentUser() user?: { companyId?: string | null },
  ) {
    if (!createPropertyDto.companyId && user?.companyId) {
      createPropertyDto.companyId = user.companyId;
    }
    return this.propertiesService.create(createPropertyDto);
  }

  @Patch('units/:unitId')
  async updateUnit(
    @Param('unitId') unitId: string,
    @Body() updateUnitDto: Partial<CreateUnitDto>,
  ) {
    return this.propertiesService.updateUnit(unitId, updateUnitDto);
  }

  @Delete('units/:unitId')
  async deleteUnit(@Param('unitId') unitId: string) {
    return this.propertiesService.deleteUnit(unitId);
  }

  @Get(':id/units')
  async getUnits(@Param('id') id: string) {
    return this.propertiesService.getUnits(id);
  }

  @Post(':id/units')
  @HttpCode(HttpStatus.CREATED)
  async createUnit(
    @Param('id') id: string,
    @Body() createUnitDto: CreateUnitDto,
  ) {
    return this.propertiesService.createUnit(id, createUnitDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.propertiesService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreatePropertyDto>,
  ) {
    return this.propertiesService.update(id, updateDto);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.propertiesService.delete(id);
  }
}
