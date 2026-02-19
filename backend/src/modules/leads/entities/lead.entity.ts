// backend/src/modules/leads/entities/lead.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { LeadContact } from './lead-contact.entity';

export type ContactStatus = 'to_contact' | 'contacted' | 'callback_scheduled' | 'unreachable';
export type LeadStatus = 'new' | 'contacted' | 'interested' | 'proposal_sent' | 'negotiation' | 'converted_to_prospect' | 'refused';

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true, name: 'full_name' })
  fullName: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  company: string;

  @Column({ default: 'web' })
  source: string;

  @Column({
    type: 'enum',
    enum: ['new', 'contacted', 'interested', 'proposal_sent', 'negotiation', 'converted_to_prospect', 'refused'],
    default: 'new',
    name: 'status'
  })
  status: string;

  @Column({ nullable: true, name: 'product_name' })
  productName: string;

  // Champs de conversion vers Prospect
  @Column({ default: false, name: 'is_converted_to_prospect' })
  isConvertedToProspect: boolean;

  @Column({ type: 'timestamp', nullable: true, name: 'converted_to_prospect_at' })
  convertedToProspectAt: Date | null;

  @Column({ type: 'int', nullable: true, name: 'converted_to_prospect_by_id' })
  convertedToProspectById: number | null;

  @Column({ type: 'int', nullable: true, name: 'prospect_id' })
  prospectId: number | null;

  // Champs de gestion contact
  @Column({
    type: 'enum',
    enum: ['to_contact', 'contacted', 'callback_scheduled', 'unreachable'],
    default: 'to_contact',
    name: 'contact_status'
  })
  contactStatus: ContactStatus;

  @Column({ type: 'timestamp', nullable: true, name: 'last_contact_date' })
  lastContactDate: Date | null;

  @Column({ type: 'timestamp', nullable: true, name: 'next_contact_date' })
  nextContactDate: Date | null;

  @Column({ type: 'int', default: 0, name: 'contact_attempts' })
  contactAttempts: number;

  @Column({ type: 'timestamp', nullable: true, name: 'entered_crm_at' })
  enteredCrmAt: Date | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_to_id' })
  assignedTo: User;

  @Column({ type: 'int', nullable: true, name: 'assigned_to_id' })
  assignedToId: number;

  // Anciens champs (gardés pour compatibilité mais plus utilisés)
  @Column({ default: false, name: 'is_converted' })
  isConverted: boolean;

  @Column({ type: 'timestamp', nullable: true, name: 'converted_at' })
  convertedAt: Date;

  @Column({ type: 'int', nullable: true, name: 'converted_to_client_id' })
  convertedToClientId: number;

  @Column({ type: 'jsonb', default: {}, name: 'custom_fields' })
  customFields: Record<string, any>;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User;

  @Column({ type: 'int', name: 'created_by_id' })
  createdById: number;

  @OneToMany(() => LeadContact, contact => contact.lead)
  contacts: LeadContact[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}