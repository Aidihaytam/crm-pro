import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Lead {
  id: number;
  fullName: string;  // Changé de firstName/lastName à fullName
  phone?: string;
  email?: string;
  address?: string;
  company?: string;
  status: string;
  productName?: string;
}

interface EditLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  onSuccess: () => void;
}

const PRODUCT_COLORS: Record<string, string> = {
  'Orange': '#FF6600',
  'Maroc Telecom': '#0066CC',
};

const STATUS_OPTIONS = [
  { value: 'new', label: 'Nouveau' },
  { value: 'contacted', label: 'Contacté' },
  { value: 'interested', label: 'Intéressé' },
  { value: 'proposal_sent', label: 'Proposition envoyée' },
  { value: 'negotiation', label: 'En négociation' },
  { value: 'signed', label: 'Signé' },
  { value: 'refused', label: 'Refusé' },
];

export const EditLeadModal: React.FC<EditLeadModalProps> = ({ isOpen, onClose, lead, onSuccess }) => {
  const { isAdmin, isCommercial, userProductName } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    company: '',
    status: 'new',
    productName: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (lead) {
      setFormData({
        fullName: lead.fullName || '',  // Utilise fullName
        phone: lead.phone || '',
        email: lead.email || '',
        address: lead.address || '',
        company: lead.company || '',
        status: lead.status,
        productName: lead.productName || '',
      });
    }
  }, [lead]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead) return;

    setLoading(true);
    setError('');

    try {
      const dataToSend: any = {
        fullName: formData.fullName,  // Envoie fullName
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
        company: formData.company,
        status: formData.status,
      };

      if (isAdmin && formData.productName) {
        dataToSend.productName = formData.productName;
      }

      await api.patch('/leads/' + lead.id, dataToSend);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la modification');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !lead) return null;

  const canEditProduct = isAdmin;

  return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">Modifier le Lead</h2>

          {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
                {error}
              </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Produit
              </label>
              {canEditProduct ? (
                  <select
                      value={formData.productName}
                      onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Sélectionnez un produit</option>
                    <option value="Orange">Orange</option>
                    <option value="Maroc Telecom">Maroc Telecom</option>
                  </select>
              ) : (
                  <div className="p-2 bg-gray-100 rounded-md flex items-center gap-2">
                    {lead.productName ? (
                        <>
                    <span
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: PRODUCT_COLORS[lead.productName] || '#666' }}
                    ></span>
                          <span className="font-medium">{lead.productName}</span>
                        </>
                    ) : (
                        <span className="text-gray-500">Non assigné</span>
                    )}
                    <span className="text-xs text-gray-500 ml-auto">(Lecture seule)</span>
                  </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom complet
              </label>
              <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Téléphone
              </label>
              <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Adresse
              </label>
              <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  rows={2}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Entreprise
              </label>
              <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Statut *
              </label>
              <select
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                {STATUS_OPTIONS.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 mt-6 pt-4 border-t">
              <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Enregistrement...' : 'Modifier'}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
};