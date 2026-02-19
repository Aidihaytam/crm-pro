import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from './entities/lead.entity';
import * as Papa from 'papaparse';

@Injectable()
export class LeadsImportService {
  constructor(
    @InjectRepository(Lead)
    private leadRepository: Repository<Lead>,
  ) {}

  // EXPORT : Leads → CSV
  async exportToCSV(): Promise<string> {
    const leads = await this.leadRepository.find({
      relations: ['createdBy'],
      order: { createdAt: 'DESC' },
    });

    const data = leads.map(lead => ({
      ID: lead.id,
      NomComplet: lead.fullName || '',  // Changé de Prenom/Nom à NomComplet
      Adresse: lead.address || '',
      Telephone: lead.phone || '',
      Email: lead.email || '',
      Entreprise: lead.company || '',
      Source: lead.source,
      Statut: lead.status,
      Produit: lead.productName || '',
      Converti: lead.isConverted ? 'Oui' : 'Non',
      CreePar: lead.createdBy ? `${lead.createdBy.firstName} ${lead.createdBy.lastName}` : '',
      DateCreation: lead.createdAt.toISOString(),
    }));

    const csv = Papa.unparse(data, {
      header: true,
      delimiter: ';',
    });

    return csv;
  }

  // IMPORT : CSV → Leads
  async importFromCSV(csvContent: string, userId: number, userProductName?: string): Promise<{ success: number; errors: string[] }> {
    const results = Papa.parse(csvContent, {
      header: true,
      delimiter: ';',
      skipEmptyLines: true,
    });

    const errors: string[] = [];
    let success = 0;

    for (const row of results.data as any[]) {
      try {
        // Validation minimale - soit NomComplet soit Telephone soit Email
        const hasContact = row.NomComplet || row.Telephone || row.Email;

        if (!hasContact) {
          errors.push(`Ligne ignorée: Aucune information de contact (nom, téléphone ou email)`);
          continue;
        }

        // Vérifier doublon (email ou téléphone)
        if (row.Email || row.Telephone) {
          const existing = await this.leadRepository.findOne({
            where: [
              row.Email ? { email: row.Email } : {},
              row.Telephone ? { phone: row.Telephone } : {},
            ],
          });

          if (existing) {
            errors.push(`${row.NomComplet || 'Inconnu'}: Doublon détecté (email ou téléphone existe déjà)`);
            continue;
          }
        }

        // Créer le lead
        const lead = this.leadRepository.create({
          fullName: row.NomComplet || null,  // Utilise fullName
          phone: row.Telephone || null,
          email: row.Email || null,
          address: row.Adresse || null,
          company: row.Entreprise || null,
          source: row.Source || 'import',
          productName: row.Produit || userProductName || null,  // Utilise le produit du CSV ou celui de l'utilisateur
          status: 'new',
          createdById: userId,
        });

        await this.leadRepository.save(lead);
        success++;

      } catch (error: any) {
        errors.push(`${(row as any).NomComplet || 'Inconnu'}: ${error.message}`);
      }
    }

    return { success, errors };
  }
}