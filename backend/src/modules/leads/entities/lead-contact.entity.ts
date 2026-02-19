import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { Lead } from './lead.entity';
import { User } from '../../users/entities/user.entity';

export type ContactType = 'phone' | 'email' | 'sms' | 'meeting' | 'other';
export type ContactResult = 'no_answer' | 'busy' | 'callback_requested' | 'not_interested' | 'interested' | 'converted' | 'wrong_number';

@Entity('lead_contacts')
export class LeadContact {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Lead, lead => lead.contacts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lead_id' })  // snake_case
  lead: Lead;

  @Column({ type: 'int', name: 'lead_id' })  // snake_case
  leadId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'contacted_by_id' })  // snake_case
  contactedBy: User;

  @Column({ type: 'int', name: 'contacted_by_id' })  // snake_case
  contactedById: number;

  @Column({
    type: 'enum',
    enum: ['phone', 'email', 'sms', 'meeting', 'other'],
    default: 'phone',
    name: 'contact_type'  // snake_case
  })
  contactType: ContactType;

  @Column({
    type: 'enum',
    enum: ['no_answer', 'busy', 'callback_requested', 'not_interested', 'interested', 'converted', 'wrong_number'],
    nullable: true,
    name: 'result'  // snake_case
  })
  result: ContactResult;

  @Column({ type: 'text', nullable: true, name: 'notes' })  // snake_case
  notes: string;

  @Column({ type: 'timestamp', nullable: true, name: 'callback_date' })  // snake_case
  callbackDate: Date | null;

  @Column({ default: false, name: 'is_successful' })  // snake_case
  isSuccessful: boolean;

  @CreateDateColumn({ name: 'created_at' })  // snake_case
  createdAt: Date;
}