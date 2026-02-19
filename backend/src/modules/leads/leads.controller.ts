import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Res,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { LeadsService } from './leads.service';
import { LeadsImportService } from './leads-import.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('leads')
export class LeadsController {
  constructor(
    private readonly leadsService: LeadsService,
    private readonly leadsImportService: LeadsImportService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createLeadDto: CreateLeadDto, @CurrentUser() user: any) {
    console.log('DEBUG - User from JWT:', user);
    return this.leadsService.create(createLeadDto, user);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@CurrentUser() user: any) {
    console.log('DEBUG - User from JWT:', user);
    return this.leadsService.findAll(user);
  }

  @Get('stats/contact')
  @UseGuards(JwtAuthGuard)
  getContactStats(@CurrentUser() user: any) {
    return this.leadsService.getContactStats(user);
  }

  @Get('export/csv')
  @UseGuards(JwtAuthGuard)
  async exportCSV(@Res() res: Response, @CurrentUser() user: any) {
    if (user.role !== 'admin') {
      throw new ForbiddenException('Accès réservé aux admins');
    }
    const csv = await this.leadsImportService.exportToCSV();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads_export.csv');
    res.send(csv);
  }

  @Post('import/csv')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async importCSV(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: any) {
    const csvContent = file.buffer.toString('utf-8');
    const result = await this.leadsImportService.importFromCSV(csvContent, user.userId || user.sub, user.productName);
    return {
      message: 'Import terminé: ' + result.success + ' lead(s) créé(s)',
      errors: result.errors,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.leadsService.findOne(+id, user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateLeadDto: UpdateLeadDto,
    @CurrentUser() user: any
  ) {
    return this.leadsService.update(+id, updateLeadDto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.leadsService.remove(+id, user);
  }

  // Endpoint convert simplifié
  @Post(':id/convert')
  @UseGuards(JwtAuthGuard)
  convert(
    @Param('id') id: string,
    @Body() conversionData: any,
    @CurrentUser() user: any
  ) {
    return this.leadsService.convert(+id, conversionData, user);
  }

  @Patch(':id/contact-status')
  @UseGuards(JwtAuthGuard)
  updateContactStatus(
    @Param('id') id: string,
    @Body() updateDto: any,
    @CurrentUser() user: any
  ) {
    return this.leadsService.updateContactStatus(+id, updateDto, user);
  }
}