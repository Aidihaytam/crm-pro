import React, { useState } from 'react';
import { leads } from '../services/api';

interface StatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadId: number;
  currentStatus: string;
  onSuccess: () => void;
}

const STATUS_OPTIONS = [
  { value: 'new', label: 'Nouveau', color: 'bg-blue-100 text-blue-800' },
  { value: 'contacted', label: 'Contacté', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'interested', label: 'Intéressé', color: 'bg-purple-100 text-purple-800' },
  { value: 'proposal_sent', label: 'Proposition envoyée', color: 'bg-orange-100 text-orange-800' },
  { value: 'negotiation', label: 'En négociation', color: 'bg-pink-100 text-pink-800' },
  { value: 'signed', label: 'Signé', color: 'bg-green-100 text-green-800' },
  { value: 'refused', label: 'Refusé', color: 'bg-red-100 text-red-800' },
];

export const StatusModal: React.FC<StatusModalProps> = ({ 
  isOpen, 
  onClose, 
  leadId, 
  currentStatus, 
  onSuccess 
}) => {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStatus === currentStatus) {
      onClose();
      return;
    }
    
    setLoading(true);
    try {
      await leads.update(leadId, { status: selectedStatus });
      onSuccess();
      onClose();
    } catch (error) {
      alert('Erreur lors de la mise à jour du statut');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6">Changer le statut</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            {STATUS_OPTIONS.map((status) => (
              <label
                key={status.value}
                className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedStatus === status.value 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="status"
                  value={status.value}
                  checked={selectedStatus === status.value}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="sr-only"
                />
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${status.color}`}>
                  {status.label}
                </span>
                {selectedStatus === status.value && (
                  <span className="ml-auto text-blue-600">✓</span>
                )}
              </label>
            ))}
          </div>

          <div className="flex gap-4 mt-6">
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
              {loading ? 'Mise à jour...' : 'Confirmer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
