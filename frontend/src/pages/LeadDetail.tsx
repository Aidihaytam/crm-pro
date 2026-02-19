import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { leads, activities } from '../services/api';
import { Lead, Activity } from '../types';
import { StatusModal } from '../components/StatusModal';
import { EditLeadModal } from '../components/EditLeadModal';
import { ContactModal } from '../components/ContactModal';
import { ContactHistory } from '../components/ContactHistory';
import { useAuth } from '../contexts/AuthContext';

const CONTACT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  to_contact: { label: 'À contacter', color: 'bg-blue-100 text-blue-800' },
  contacted: { label: 'Contacté', color: 'bg-green-100 text-green-800' },
  callback_scheduled: { label: 'Rappel programmé', color: 'bg-orange-100 text-orange-800' },
  unreachable: { label: 'Injoignable', color: 'bg-red-100 text-red-800' },
};

const STATUS_LABELS: Record<string, string> = {
  new: 'Nouveau',
  contacted: 'Contacté',
  interested: 'Intéressé',
  proposal_sent: 'Proposition envoyée',
  negotiation: 'En négociation',
  signed: 'Signé',
  refused: 'Refusé',
};

const STATUS_COLORS: Record<string, string> = {
  new: 'bg-blue-100 text-blue-800',
  contacted: 'bg-yellow-100 text-yellow-800',
  interested: 'bg-purple-100 text-purple-800',
  proposal_sent: 'bg-orange-100 text-orange-800',
  negotiation: 'bg-pink-100 text-pink-800',
  signed: 'bg-green-100 text-green-800',
  refused: 'bg-red-100 text-red-800',
};

export const LeadDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lead, setLead] = useState<Lead | null>(null);
  const [activitiesList, setActivitiesList] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');

  useEffect(() => {
    if (id) {
      loadLead(parseInt(id));
    }
  }, [id]);

  const loadLead = async (leadId: number) => {
    try {
      const [leadRes, activitiesRes] = await Promise.all([
        leads.getOne(leadId),
        activities.getByLead(leadId).catch(() => ({ data: [] })),
      ]);
      setLead(leadRes.data);
      setActivitiesList(activitiesRes.data);
    } catch (error) {
      console.error('Erreur chargement lead:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fonction de conversion simple (comme avant)
  const handleConvert = async () => {
    if (!lead) return;

    if (!window.confirm('Êtes-vous sûr de vouloir convertir ce lead en prospect ?')) return;

    setIsConverting(true);
    try {
      await leads.convert(lead.id, {});
      alert('Lead converti en prospect avec succès');
      navigate('/leads');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Erreur lors de la conversion');
    } finally {
      setIsConverting(false);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('fr-FR');
  };

  if (loading) return <div className="p-8">Chargement...</div>;
  if (!lead) return <div className="p-8">Lead non trouvé</div>;

  const contactStatus = CONTACT_STATUS_LABELS[lead.contactStatus];

  return (
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <button
                onClick={() => navigate('/leads')}
                className="text-blue-600 hover:text-blue-800 mb-2"
            >
              ← Retour aux leads
            </button>
            <h1 className="text-3xl font-bold">
              {lead.fullName || 'Sans nom'}
            </h1>
            <div className="flex gap-4 mt-2 text-gray-600 flex-wrap">
              {lead.address && (
                  <span className="flex items-center gap-1" title={lead.address}>
                📍 {lead.address.length > 50 ? lead.address.substring(0, 50) + '...' : lead.address}
              </span>
              )}
              {lead.phone && <span>📞 {lead.phone}</span>}
              {lead.email && <span>📧 {lead.email}</span>}
              {lead.company && <span>🏢 {lead.company}</span>}
            </div>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <div className="flex gap-2">
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${STATUS_COLORS[lead.status]}`}>
              {STATUS_LABELS[lead.status]}
            </span>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${contactStatus.color}`}>
              {contactStatus.label}
            </span>
            </div>
            {lead.isConverted && (
                <span className="px-4 py-2 rounded-full text-sm font-semibold bg-green-100 text-green-800">
              ✅ Converti en prospect
            </span>
            )}
          </div>
        </div>

        {/* Alertes */}
        {lead.nextContactDate && new Date(lead.nextContactDate) <= new Date() && !lead.isConverted && (
            <div className="mb-4 p-4 bg-orange-100 border-l-4 border-orange-500 text-orange-800 rounded">
              <strong>⏰ Rappel à effectuer !</strong>
              <p>Date prévue : {formatDate(lead.nextContactDate)}</p>
            </div>
        )}

        {/* Stats rapides */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">Entré dans le CRM</p>
            <p className="font-semibold">{formatDate(lead.enteredCrmAt || lead.createdAt)}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">Dernier contact</p>
            <p className="font-semibold">{formatDate(lead.lastContactDate)}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">Prochain contact</p>
            <p className="font-semibold text-blue-600">{formatDate(lead.nextContactDate)}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">Tentatives</p>
            <p className="font-semibold">{lead.contactAttempts} contact(s)</p>
          </div>
        </div>

        {/* Message si déjà converti */}
        {lead.isConverted && (
            <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-500 text-green-800 rounded">
              <strong>✅ Lead converti en prospect</strong>
              <p>Converti le : {formatDate(lead.convertedAt?.toISOString())}</p>
              <p>Ce lead a été transféré aux prospects.</p>
            </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 border-b mb-6">
          <button
              onClick={() => setActiveTab('info')}
              className={`pb-2 px-4 ${activeTab === 'info' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          >
            📋 Informations
          </button>
          <button
              onClick={() => setActiveTab('history')}
              className={`pb-2 px-4 ${activeTab === 'history' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          >
            📞 Historique des contacts
          </button>
        </div>

        {activeTab === 'info' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Colonne gauche - Informations */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-semibold mb-4">Informations détaillées</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="text-sm text-gray-500">📍 Adresse complète</label>
                      <p className="font-medium text-lg">{lead.address || 'Non renseignée'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Téléphone</label>
                      <p className="font-medium text-lg">{lead.phone || '-'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Email</label>
                      <p className="font-medium">{lead.email || '-'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Entreprise</label>
                      <p className="font-medium">{lead.company || '-'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Source</label>
                      <p className="font-medium capitalize">{lead.source}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Produit</label>
                      <p className="font-medium">{lead.productName || '-'}</p>
                    </div>
                  </div>
                </div>

                {/* Historique des activités système */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-semibold mb-4">Activités système</h2>
                  {activitiesList.length === 0 ? (
                      <p className="text-gray-500">Aucune activité enregistrée</p>
                  ) : (
                      <div className="space-y-4">
                        {activitiesList.map((activity) => (
                            <div key={activity.id} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                {activity.performedBy.firstName[0]}
                              </div>
                              <div className="flex-1">
                                <div className="flex justify-between items-start">
                                  <p className="font-medium">
                                    {activity.performedBy.firstName} {activity.performedBy.lastName}
                                  </p>
                                  <span className="text-sm text-gray-500">
                            {new Date(activity.createdAt).toLocaleString('fr-FR')}
                          </span>
                                </div>
                                <p className="text-gray-700 mt-1">{activity.content}</p>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
                </div>
              </div>

              {/* Colonne droite - Actions */}
              <div className="space-y-4">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-semibold mb-4">Actions</h2>
                  <div className="space-y-3">
                    {!lead.isConverted && (
                        <>
                          <button
                              onClick={() => setIsContactModalOpen(true)}
                              className="w-full px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center justify-center gap-2"
                          >
                            <span>📞</span>
                            <span>Contacter le lead</span>
                          </button>

                          {/* BOUTON CONVERTIR EN PROSPECT (quand statut = interested) */}
                          {lead.status === 'interested' && (
                              <button
                                  onClick={handleConvert}
                                  disabled={isConverting}
                                  className="w-full px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center justify-center gap-2 disabled:opacity-50"
                              >
                                <span>🎯</span>
                                <span>{isConverting ? 'Conversion...' : 'Convertir en prospect'}</span>
                              </button>
                          )}

                          <button
                              onClick={() => setIsStatusModalOpen(true)}
                              className="w-full px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600"
                          >
                            🔄 Changer le statut
                          </button>
                        </>
                    )}

                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      ✏️ Modifier les infos
                    </button>
                  </div>
                </div>
              </div>
            </div>
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ContactHistory leadId={lead.id} />
              </div>
              {!lead.isConverted && (
                  <div>
                    <button
                        onClick={() => setIsContactModalOpen(true)}
                        className="w-full px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center justify-center gap-2"
                    >
                      <span>➕</span>
                      <span>Ajouter un contact</span>
                    </button>
                  </div>
              )}
            </div>
        )}

        <StatusModal
            isOpen={isStatusModalOpen}
            onClose={() => setIsStatusModalOpen(false)}
            leadId={lead.id}
            currentStatus={lead.status}
            onSuccess={() => loadLead(lead.id)}
        />

        <EditLeadModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            lead={lead}
            onSuccess={() => loadLead(lead.id)}
        />

        {!lead.isConverted && (
            <ContactModal
                isOpen={isContactModalOpen}
                onClose={() => setIsContactModalOpen(false)}
                leadId={lead.id}
                leadName={lead.fullName || 'Sans nom'}
                onSuccess={() => loadLead(lead.id)}
            />
        )}
      </div>
  );
};