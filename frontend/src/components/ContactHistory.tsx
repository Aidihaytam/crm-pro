import React, { useEffect, useState } from 'react';
import { leadContacts } from '../services/api';
import { LeadContact } from '../types';

interface ContactHistoryProps {
    leadId: number;
}

const RESULT_LABELS: Record<string, string> = {
    no_answer: 'Pas de réponse',
    busy: 'Occupé',
    callback_requested: 'Rappel demandé',
    not_interested: 'Pas intéressé',
    interested: 'Intéressé',
    converted: 'Converti',
    wrong_number: 'Numéro erroné',
};

const RESULT_COLORS: Record<string, string> = {
    no_answer: 'bg-gray-100 text-gray-800',
    busy: 'bg-yellow-100 text-yellow-800',
    callback_requested: 'bg-blue-100 text-blue-800',
    not_interested: 'bg-red-100 text-red-800',
    interested: 'bg-green-100 text-green-800',
    converted: 'bg-purple-100 text-purple-800',
    wrong_number: 'bg-orange-100 text-orange-800',
};

const TYPE_ICONS: Record<string, string> = {
    phone: '📞',
    email: '📧',
    sms: '💬',
    meeting: '🤝',
    other: '📝',
};

export const ContactHistory: React.FC<ContactHistoryProps> = ({ leadId }) => {
    const [contacts, setContacts] = useState<LeadContact[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadContacts();
    }, [leadId]);

    const loadContacts = async () => {
        try {
            const response = await leadContacts.getByLead(leadId);
            setContacts(response.data);
        } catch (error) {
            console.error('Erreur chargement historique:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-4 text-center">Chargement...</div>;

    if (contacts.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-lg">
                <span className="text-4xl block mb-2">📭</span>
                <p>Aucun contact enregistré</p>
                <p className="text-sm mt-1">Cliquez sur "Contacter" pour ajouter un suivi</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {contacts.map((contact) => (
                <div
                    key={contact.id}
                    className={`p-4 rounded-lg border-l-4 ${
                        contact.isSuccessful ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'
                    }`}
                >
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">{TYPE_ICONS[contact.contactType]}</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${RESULT_COLORS[contact.result]}`}>
                {RESULT_LABELS[contact.result]}
              </span>
                            {contact.isSuccessful && (
                                <span className="text-green-600 text-sm">✓ Réussi</span>
                            )}
                        </div>
                        <span className="text-sm text-gray-500">
              {new Date(contact.createdAt).toLocaleString('fr-FR')}
            </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-1">
                        Par: {contact.contactedBy.firstName} {contact.contactedBy.lastName}
                    </p>

                    {contact.notes && (
                        <div className="mt-3 p-3 bg-white rounded border">
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{contact.notes}</p>
                        </div>
                    )}

                    {contact.callbackDate && (
                        <div className="mt-2 flex items-center gap-2 text-blue-600 text-sm">
                            <span>⏰</span>
                            <span>Rappel prévu le {new Date(contact.callbackDate).toLocaleString('fr-FR')}</span>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};