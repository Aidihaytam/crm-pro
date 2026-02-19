import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const PRODUCT_COLORS: Record<string, string> = {
  'Orange': '#FF6600',
  'Maroc Telecom': '#0066CC',
};

export const AddLeadModal: React.FC<AddLeadModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { isAdmin, isCommercial, userProductName } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '', // Un seul champ
    phone: '',
    email: '',
    address: '',
    company: '',
    source: 'web',
    productName: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        fullName: '',
        phone: '',
        email: '',
        address: '',
        company: '',
        source: 'web',
        productName: isCommercial && userProductName ? userProductName : '',
      });
      setError('');
    }
  }, [isOpen, isCommercial, userProductName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const dataToSend: any = {
        source: formData.source,
      };

      if (formData.fullName.trim()) dataToSend.fullName = formData.fullName.trim();
      if (formData.phone.trim()) dataToSend.phone = formData.phone.trim();
      if (formData.email.trim()) dataToSend.email = formData.email.trim();
      if (formData.address.trim()) dataToSend.address = formData.address.trim();
      if (formData.company.trim()) dataToSend.company = formData.company.trim();

      // Produit
      if (isCommercial && userProductName) {
        dataToSend.productName = userProductName;
      } else if (isAdmin && formData.productName) {
        dataToSend.productName = formData.productName;
      }

      console.log('DEBUG - Envoi:', dataToSend);

      await api.post('/leads', dataToSend);
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Erreur:', err.response?.data);
      setError(err.response?.data?.message || 'Erreur création lead');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">Nouveau Lead</h2>

          {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
                {error}
              </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Produit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Produit</label>
              {isCommercial && userProductName ? (
                  <div className="p-2 bg-gray-100 rounded flex items-center gap-2">
                <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: PRODUCT_COLORS[userProductName] }}
                />
                    <span>{userProductName}</span>
                    <span className="text-xs text-gray-500 ml-auto">(Assigné)</span>
                  </div>
              ) : isAdmin ? (
                  <select
                      value={formData.productName}
                      onChange={(e) => setFormData({...formData, productName: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                  >
                    <option value="">Sélectionner...</option>
                    <option value="Orange">Orange</option>
                    <option value="Maroc Telecom">Maroc Telecom</option>
                  </select>
              ) : (
                  <div className="text-yellow-600 text-sm">Aucun produit assigné</div>
              )}
            </div>

            {/* Nom complet (seul champ) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom complet <span className="text-gray-400">(optionnel)</span>
              </label>
              <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  placeholder="Jean Dupont"
              />
            </div>

            {/* Téléphone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Téléphone <span className="text-gray-400">(optionnel)</span>
              </label>
              <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  placeholder="06 12 34 56 78"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-gray-400">(optionnel)</span>
              </label>
              <input
                  type="text"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  placeholder="jean.dupont@exemple.com"
              />
            </div>

            {/* Adresse */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Adresse <span className="text-gray-400">(optionnel)</span>
              </label>
              <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded resize-none"
                  rows={2}
                  placeholder="123 rue de la Paix, 75000 Paris"
              />
            </div>

            {/* Entreprise */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Entreprise <span className="text-gray-400">(optionnel)</span>
              </label>
              <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({...formData, company: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  placeholder="Nom de l'entreprise"
              />
            </div>

            {/* Source */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
              <select
                  value={formData.source}
                  onChange={(e) => setFormData({...formData, source: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
              >
                <option value="web">🌐 Site Web</option>
                <option value="phone">📞 Téléphone</option>
                <option value="email">📧 Email</option>
                <option value="import">📥 Import/Meta</option>
                <option value="other">❓ Autre</option>
              </select>
            </div>

            {/* Boutons */}
            <div className="flex gap-3 mt-6 pt-4 border-t">
              <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? '...' : 'Créer le Lead'}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
};