import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';  // AJOUT
import { ConfigModule } from '@nestjs/config';  // AJOUT
import { LeadsController } from './leads.controller';
import { LeadsService } from './leads.service';
import { LeadContactsController } from './lead-contacts.controller';
import { LeadContactsService } from './lead-contacts.service';
import { LeadsImportService } from './leads-import.service';
import { Lead } from './entities/lead.entity';
import { LeadContact } from './entities/lead-contact.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lead, LeadContact]),
    JwtModule.register({}),  // AJOUT - Configuration vide, les valeurs viennent de JwtAuthGuard
    ConfigModule,  // AJOUT
  ],
  controllers: [LeadsController, LeadContactsController],
  providers: [LeadsService, LeadContactsService, LeadsImportService],
  exports: [LeadsService, LeadContactsService],
})
export class LeadsModule {}