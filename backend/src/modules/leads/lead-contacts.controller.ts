import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { LeadContactsService } from './lead-contacts.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('lead-contacts')
@UseGuards(JwtAuthGuard)
export class LeadContactsController {
    constructor(private readonly contactsService: LeadContactsService) {}

    @Post()
    create(@Body() createDto: CreateContactDto, @CurrentUser() user: any) {
        return this.contactsService.create(createDto, user.userId || user.sub);
    }

    @Get('lead/:leadId')
    findByLead(@Param('leadId') leadId: string) {
        return this.contactsService.findByLead(+leadId);
    }

    @Get('pending-callbacks')
    getPendingCallbacks(@CurrentUser() user: any) {
        const productName = user.role === 'commercial' ? user.productName : undefined;
        return this.contactsService.getPendingCallbacks(user.userId || user.sub, productName);
    }

    @Get('to-contact')
    getLeadsToContact(@CurrentUser() user: any) {
        const productName = user.role === 'commercial' ? user.productName : undefined;
        return this.contactsService.getLeadsToContact(user.userId || user.sub, productName);
    }
}