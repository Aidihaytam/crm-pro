import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from './entities/lead.entity';

@Injectable()
export class LeadsService {
  constructor(
      @InjectRepository(Lead)
      private leadRepository: Repository<Lead>,
  ) {}

  async create(createLeadDto: any, user: any): Promise<Lead> {
    console.log('DEBUG - CreateLeadDto:', createLeadDto);
    console.log('DEBUG - User:', user);

    let productName = createLeadDto.productName;

    // Commercial : forcer son produit
    if (user.role === 'commercial') {
      productName = user.productName;
    }

    if (!productName) {
      throw new ForbiddenException('Un produit doit être assigné au lead');
    }

    // Tous les champs sont optionnels
    const lead = this.leadRepository.create({
      fullName: createLeadDto.fullName || null,
      phone: createLeadDto.phone || null,
      email: createLeadDto.email || null,
      address: createLeadDto.address || null,
      company: createLeadDto.company || null,
      source: createLeadDto.source || 'web',
      productName: productName,
      createdById: user.userId || user.sub,
      status: 'new',
      isConverted: false,
      contactStatus: 'to_contact',
      enteredCrmAt: new Date(),
    });

    console.log('DEBUG - Lead créé:', lead);

    const savedResult = await this.leadRepository.save(lead);
    const savedLead = Array.isArray(savedResult) ? savedResult[0] : savedResult;
    return this.findOne(savedLead.id, user);
  }

  async findAll(user: any): Promise<Lead[]> {
    // Ne pas inclure les leads déjà convertis
    const query = this.leadRepository.createQueryBuilder('lead')
        .leftJoinAndSelect('lead.assignedTo', 'assignedTo')
        .leftJoinAndSelect('lead.createdBy', 'createdBy')
        .where('lead.deleted_at IS NULL')
        .andWhere('lead.is_converted = :converted', { converted: false });

    if (user.role === 'commercial') {
      if (!user.productName) {
        throw new ForbiddenException("Vous n'avez pas de produit assigné");
      }
      query.andWhere('lead.product_name = :productName', {
        productName: user.productName,
      });
    }

    return query.orderBy('lead.created_at', 'DESC').getMany();
  }

  async findOne(id: number, user: any): Promise<Lead> {
    const lead = await this.leadRepository.findOne({
      where: { id },
      relations: ['assignedTo', 'createdBy'],
    });

    if (!lead) throw new NotFoundException('Lead non trouvé');

    if (user.role === 'commercial' && lead.productName !== user.productName) {
      throw new ForbiddenException('Vous ne pouvez pas accéder à ce lead');
    }

    return lead;
  }

  async update(id: number, updateLeadDto: any, user: any): Promise<Lead> {
    const lead = await this.findOne(id, user);

    if (user.role === 'commercial' && updateLeadDto.productName) {
      delete updateLeadDto.productName;
    }

    Object.assign(lead, updateLeadDto);
    const savedResult = await this.leadRepository.save(lead);
    const savedLead = Array.isArray(savedResult) ? savedResult[0] : savedResult;
    return this.findOne(savedLead.id, user);
  }

  async remove(id: number, user: any): Promise<void> {
    const lead = await this.findOne(id, user);
    await this.leadRepository.softRemove(lead);
  }

  // MÉTHODE CONVERT SIMPLIFIÉE
  async convert(id: number, conversionData: any, user: any): Promise<any> {
    const lead = await this.findOne(id, user);

    if (lead.isConverted) {
      throw new ForbiddenException('Lead déjà converti');
    }

    lead.isConverted = true;
    lead.convertedAt = new Date();
    lead.status = 'signed';

    await this.leadRepository.save(lead);

    return {
      message: 'Lead converti en prospect avec succès',
      leadId: lead.id,
      productName: lead.productName,
    };
  }

  async updateContactStatus(id: number, updateDto: any, user: any): Promise<Lead> {
    const lead = await this.findOne(id, user);

    const updateData: any = {
      contactStatus: updateDto.contactStatus,
    };

    if (updateDto.nextContactDate) {
      updateData.nextContactDate = new Date(updateDto.nextContactDate);
    } else {
      updateData.nextContactDate = null;
    }

    await this.leadRepository.update(id, updateData);

    return this.findOne(id, user);
  }

  async getContactStats(user: any): Promise<any> {
    const baseQuery = this.leadRepository.createQueryBuilder('lead')
        .where('lead.deleted_at IS NULL')
        .andWhere('lead.is_converted = :converted', { converted: false });

    if (user.role === 'commercial') {
      baseQuery.andWhere('lead.product_name = :productName', { productName: user.productName });
    }

    const total = await baseQuery.getCount();

    const toContact = await baseQuery.clone()
        .andWhere('lead.contact_status = :status', { status: 'to_contact' })
        .getCount();

    const contacted = await baseQuery.clone()
        .andWhere('lead.contact_status = :status', { status: 'contacted' })
        .getCount();

    const callbackScheduled = await baseQuery.clone()
        .andWhere('lead.contact_status = :status', { status: 'callback_scheduled' })
        .getCount();

    const pendingCallbacks = await baseQuery.clone()
        .andWhere('lead.contact_status = :status', { status: 'callback_scheduled' })
        .andWhere('lead.next_contact_date <= :now', { now: new Date() })
        .getCount();

    const converted = await this.leadRepository.createQueryBuilder('lead')
        .where('lead.deleted_at IS NULL')
        .andWhere('lead.is_converted = :converted', { converted: true })
        .andWhere(user.role === 'commercial' ? 'lead.product_name = :productName' : '1=1',
            user.role === 'commercial' ? { productName: user.productName } : {})
        .getCount();

    return {
      total,
      toContact,
      contacted,
      callbackScheduled,
      pendingCallbacks,
      unreachable: total - toContact - contacted - callbackScheduled,
      converted,
    };
  }
}