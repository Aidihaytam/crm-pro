import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { leads, leadContacts } from '../services/api';
import { Lead, ContactStats } from '../types';
import { AddLeadModal } from '../components/AddLeadModal';
import { ImportExportModal } from '../components/ImportExportModal';
import { ContactDashboard } from '../components/ContactDashboard';
import { useAuth } from '../contexts/AuthContext';

const PRODUCT_COLORS: Record<string, string> = {
  'Orange': '#FF6600',
  'Maroc Telecom': '#0066CC',
};

const CONTACT_STATUS_FILTERS = [
  { value: 'all', label: 'Tous', color: 'bg-gray-100' },
  { value: 'to_contact', label: 'À contacter', color: 'bg-blue-100 text-blue-800' },
  { value: 'callback_scheduled', label: 'Rappels', color: 'bg-orange-100 text-orange-800' },
  { value: 'contacted', label: 'Contactés', color: 'bg-green-100 text-green-800' },
];

export const Leads: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, isCommercial, userProductName } = useAuth();
  const [leadsList, setLeadsList] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showPendingCallbacks, setShowPendingCallbacks] = useState(false);

  useEffect(() => {
    loadLeads();
  }, []);

  useEffect(() => {
    filterLeads();
  }, [leadsList, activeFilter, showPendingCallbacks]);

  const loadLeads = async () => {
    try {
      const response = await leads.getAll();
      setLeadsList(response.data);
    } catch (error) {
      console.error('Erreur chargement leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterLeads = () => {
    let filtered = [...leadsList];

    if (activeFilter !== 'all') {
      filtered = filtered.filter(l => l.contactStatus === activeFilter);
    }

    if (showPendingCallbacks) {
      filtered = filtered.filter(l =>
          l.contactStatus === 'callback_scheduled' &&
          l.nextContactDate &&
          new Date(l.nextContactDate) <= new Date()
      );
    }

    setFilteredLeads(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'contacted': return 'bg-yellow-100 text-yellow-800';
      case 'interested': return 'bg-purple-100 text-purple-800';
      case 'proposal_sent': return 'bg-orange-100 text-orange-800';
      case 'negotiation': return 'bg-pink-100 text-pink-800';
      case 'signed': return 'bg-green-100 text-green-800';
      case 'refused': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'new': return 'Nouveau';
      case 'contacted': return 'Contacté';
      case 'interested': return 'Intéressé';
      case 'proposal_sent': return 'Proposition envoyée';
      case 'negotiation': return 'En négociation';
      case 'signed': return 'Signé';
      case 'refused': return 'Refusé';
      default: return status;
    }
  };

  const getContactStatusBadge = (lead: Lead) => {
    const configs: Record<string, { label: string; color: string; icon: string }> = {
      to_contact: { label: 'À contacter', color: 'bg-blue-100 text-blue-800', icon: '📞' },
      contacted: { label: 'Contacté', color: 'bg-green-100 text-green-800', icon: '✅' },
      callback_scheduled: { label: 'Rappel', color: 'bg-orange-100 text-orange-800', icon: '⏰' },
      unreachable: { label: 'Injoignable', color: 'bg-red-100 text-red-800', icon: '🚫' },
    };

    const config = configs[lead.contactStatus] || configs.to_contact;
    const isOverdue = lead.nextContactDate && new Date(lead.nextContactDate) <= new Date();

    return (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${config.color} flex items-center gap-1`}>
        {config.icon}
          {config.label}
          {lead.contactStatus === 'callback_scheduled' && isOverdue && (
              <span className="ml-1 animate-pulse">🔴</span>
          )}
      </span>
    );
  };

  const getProductBadge = (lead: Lead) => {
    if (!lead.productName) return null;
    const color = PRODUCT_COLORS[lead.productName] || '#666';
    return (
        <span
            className="px-2 py-1 rounded-full text-xs font-semibold text-white ml-2"
            style={{ backgroundColor: color }}
        >
        {lead.productName}
      </span>
    );
  };

  if (loading) return <div className="p-8">Chargement...</div>;

  return (
      <div className="p-6">
        {/* Dashboard Stats */}
        <ContactDashboard />

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {isCommercial ? (`Mes Leads - ${userProductName || ''}`) : 'Tous les Leads'}
            </h1>
            <p className="text-gray-500">
              {filteredLeads.length} sur {leadsList.length} lead(s)
            </p>
          </div>
          <div className="flex gap-3">
            {isAdmin && (
                <button
                    onClick={() => setIsImportExportOpen(true)}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center gap-2"
                >
                  <span>📂</span>
                  <span>Import / Export</span>
                </button>
            )}
            <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2"
            >
              <span>+</span>
              <span>Nouveau Lead</span>
            </button>
          </div>
        </div>

        {/* Filtres */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {CONTACT_STATUS_FILTERS.map((filter) => (
                <button
                    key={filter.value}
                    onClick={() => setActiveFilter(filter.value)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        activeFilter === filter.value
                            ? `${filter.color} ring-2 ring-offset-2 ring-blue-500`
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  {filter.label}
                </button>
            ))}
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
                type="checkbox"
                checked={showPendingCallbacks}
                onChange={(e) => setShowPendingCallbacks(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">
            Afficher uniquement les rappels en retard ⏰
          </span>
          </label>
        </div>

        {/* Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prochaine action</th>
              {!isCommercial && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produit</th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut lead</th>
            </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
            {filteredLeads.map((lead) => (
                <tr
                    key={lead.id}
                    onClick={() => navigate(`/leads/${lead.id}`)}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="font-medium text-blue-600">
                      {lead.fullName || 'Sans nom'}
                      {getProductBadge(lead)}
                    </div>
                    <div className="text-sm text-gray-500">
                      Entré le {new Date(lead.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm">{lead.phone || '-'}</div>
                    <div className="text-sm text-gray-500">{lead.email || '-'}</div>
                  </td>
                  <td className="px-6 py-4">
                    {getContactStatusBadge(lead)}
                    {lead.contactAttempts > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          {lead.contactAttempts} tentative(s)
                        </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {lead.nextContactDate ? (
                        <div className={`text-sm ${
                            new Date(lead.nextContactDate) <= new Date()
                                ? 'text-red-600 font-semibold'
                                : 'text-gray-600'
                        }`}>
                          {new Date(lead.nextContactDate) <= new Date() ? '🔴 ' : '📅 '}
                          {new Date(lead.nextContactDate).toLocaleString('fr-FR')}
                        </div>
                    ) : (
                        <span className="text-gray-400 text-sm">-</span>
                    )}
                  </td>
                  {!isCommercial && (
                      <td className="px-6 py-4">
                        {lead.productName ? (
                            <span
                                className="px-2 py-1 rounded-full text-xs font-semibold text-white"
                                style={{ backgroundColor: PRODUCT_COLORS[lead.productName] || '#666' }}
                            >
                        {lead.productName}
                      </span>
                        ) : (
                            <span className="text-gray-400">-</span>
                        )}
                      </td>
                  )}
                  <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(lead.status)}`}>
                    {getStatusLabel(lead.status)}
                  </span>
                  </td>
                </tr>
            ))}
            </tbody>
          </table>
          {filteredLeads.length === 0 && (
              <p className="p-8 text-center text-gray-500">Aucun lead trouvé</p>
          )}
        </div>

        <AddLeadModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSuccess={loadLeads}
        />

        <ImportExportModal
            isOpen={isImportExportOpen}
            onClose={() => setIsImportExportOpen(false)}
            onImportSuccess={loadLeads}
        />
      </div>
  );
};