export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'admin' | 'manager' | 'commercial' | 'operateur';
  isActive: boolean;
  productName?: string;
  managerId?: number;
  createdAt: string;
}

export interface Activity {
  id: number;
  type: string;
  content: string;
  leadId: number;
  performedById: number;
  performedBy: {
    id: number;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

export type ContactType = 'phone' | 'email' | 'sms' | 'meeting' | 'other';
export type ContactResult = 'no_answer' | 'busy' | 'callback_requested' | 'not_interested' | 'interested' | 'converted' | 'wrong_number';
export type ContactStatus = 'to_contact' | 'contacted' | 'callback_scheduled' | 'unreachable';
export type LeadStatus = 'new' | 'contacted' | 'interested' | 'proposal_sent' | 'negotiation' | 'converted_to_prospect' | 'refused';

export interface LeadContact {
  id: number;
  leadId: number;
  contactType: ContactType;
  result: ContactResult;
  notes?: string;
  callbackDate?: string;
  isSuccessful: boolean;
  contactedBy: {
    id: number;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

export interface Lead {
  id: number;
  fullName: string;
  phone?: string;
  email?: string;
  address?: string;
  company?: string;
  source: string;
  status: LeadStatus;  // MISE À JOUR
  productName?: string;

  // Champs conversion Prospect
  isConvertedToProspect: boolean;
  convertedToProspectAt?: string;
  convertedToProspectById?: number;
  prospectId?: number;

  // Champs gestion contact
  contactStatus: ContactStatus;
  lastContactDate?: string;
  nextContactDate?: string;
  contactAttempts: number;
  enteredCrmAt?: string;

  assignedToId?: number;
  assignedTo?: any;

  // Anciens champs (compatibilité)
  isConverted: boolean;
  convertedAt?: Date;
  convertedToClientId?: number;

  createdById: number;
  createdBy?: any;
  createdAt: string;
  updatedAt: string;
  contacts?: LeadContact[];
}

export interface ContactStats {
  total: number;
  toContact: number;
  contacted: number;
  callbackScheduled: number;
  pendingCallbacks: number;
  unreachable: number;
  convertedToProspect: number;  // AJOUT
}

export interface Product {
  id: number;
  name: string;
  color: string;
}

// Interface Prospect (vide pour le moment)
export interface Prospect {
  id: number;
  // À compléter quand on créera le module
}