import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeadContact } from './entities/lead-contact.entity';
import { Lead } from './entities/lead.entity';

@Injectable()
export class LeadContactsService {
  constructor(
    @InjectRepository(LeadContact)
    private contactRepository: Repository<LeadContact>,
    @InjectRepository(Lead)
    private leadRepository: Repository<Lead>,
  ) {}

  async create(createDto: any, userId: number): Promise<LeadContact> {
    const lead = await this.leadRepository.findOne({ where: { id: createDto.leadId } });
    if (!lead) throw new NotFoundException('Lead non trouvé');

    // Créer le contact
    const contactData: Partial<LeadContact> = {
      leadId: createDto.leadId,
      contactedById: userId,
      contactType: createDto.contactType,
      result: createDto.result,
      notes: createDto.notes || null,
      callbackDate: createDto.callbackDate ? new Date(createDto.callbackDate) : null,
      isSuccessful: createDto.isSuccessful,
    };

    const contact = this.contactRepository.create(contactData as any);

    // CORRECTION ICI : Gérer le cas où save() retourne un array
    const savedResult = await this.contactRepository.save(contact);

    // Si c'est un array, prendre le premier élément, sinon prendre l'objet
    const savedContact = Array.isArray(savedResult) ? savedResult[0] : savedResult;

    // Mettre à jour le lead avec les infos de contact
    const updateData: Partial<Lead> = {
      lastContactDate: new Date(),
      contactAttempts: lead.contactAttempts + 1,
    };

    // Déterminer le statut de contact suivant le résultat
    switch (createDto.result) {
      case 'callback_requested':
        updateData.contactStatus = 'callback_scheduled';
        updateData.nextContactDate = createDto.callbackDate ? new Date(createDto.callbackDate) : null;
        break;
      case 'interested':
      case 'converted':
        updateData.contactStatus = 'contacted';
        updateData.nextContactDate = null;
        break;
      case 'no_answer':
      case 'busy':
        updateData.contactStatus = 'to_contact';
        // Programmer rappel dans 2 jours si pas de date spécifiée
        if (!createDto.callbackDate) {
          const nextDate = new Date();
          nextDate.setDate(nextDate.getDate() + 2);
          updateData.nextContactDate = nextDate;
        } else {
          updateData.nextContactDate = new Date(createDto.callbackDate);
        }
        break;
      case 'wrong_number':
      case 'not_interested':
        updateData.contactStatus = 'unreachable';
        updateData.nextContactDate = null;
        break;
    }

    await this.leadRepository.update(lead.id, updateData);

    return this.findOne(savedContact.id);
  }

  async findByLead(leadId: number): Promise<LeadContact[]> {
    return this.contactRepository.find({
      where: { leadId },
      relations: ['contactedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<LeadContact> {
    const contact = await this.contactRepository.findOne({
      where: { id },
      relations: ['contactedBy', 'lead'],
    });
    if (!contact) throw new NotFoundException('Contact non trouvé');
    return contact;
  }

  async getPendingCallbacks(userId: number, productName?: string): Promise<Lead[]> {
    const query = this.leadRepository.createQueryBuilder('lead')
      .where('lead.contactStatus = :status', { status: 'callback_scheduled' })
      .andWhere('lead.nextContactDate <= :now', { now: new Date() })
      .andWhere('lead.isConverted = :converted', { converted: false });

    if (productName) {
      query.andWhere('lead.productName = :productName', { productName });
    }

    return query.orderBy('lead.nextContactDate', 'ASC').getMany();
  }

  async getLeadsToContact(userId: number, productName?: string): Promise<Lead[]> {
    const query = this.leadRepository.createQueryBuilder('lead')
      .where('lead.contactStatus IN (:...statuses)', {
        statuses: ['to_contact', 'unreachable']
      })
      .andWhere('lead.isConverted = :converted', { converted: false });

    if (productName) {
      query.andWhere('lead.productName = :productName', { productName });
    }

    // Priorité : ceux avec nextContactDate dépassée ou null
    query.orderBy(
      'CASE WHEN lead.nextContactDate IS NULL THEN 0 ELSE 1 END',
      'ASC'
    ).addOrderBy('lead.nextContactDate', 'ASC');

    return query.getMany();
  }
}