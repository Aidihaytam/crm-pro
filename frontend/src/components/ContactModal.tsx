import React, { useState } from 'react';
import { leadContacts } from '../services/api';

interface ContactModalProps {
    isOpen: boolean;
    onClose: () => void;
    leadId: number;
    leadName: string;
    onSuccess: () => void;
}

const CONTACT_TYPES = [
    { value: 'phone', label: '📞 Appel téléphonique' },
    { value: 'email', label: '📧 Email' },
    { value: 'sms', label: '💬 SMS' },
    { value: 'meeting', label: '🤝 Rendez-vous' },
    { value: 'other', label: '📝 Autre' },
];

const CONTACT_RESULTS = [
    { value: 'no_answer', label: '❌ Pas de réponse', color: 'bg-gray-100' },
    { value: 'busy', label: '📵 Occupé', color: 'bg-yellow-100' },
    { value: 'callback_requested', label: '⏰ Rappel demandé', color: 'bg-blue-100' },
    { value: 'not_interested', label: '🚫 Pas intéressé', color: 'bg-red-100' },
    { value: 'interested', label: '✅ Intéressé', color: 'bg-green-100' },
    { value: 'converted', label: '🎉 Converti', color: 'bg-purple-100' },
    { value: 'wrong_number', label: '⚠️ Numéro erroné', color: 'bg-orange-100' },
];

export const ContactModal: React.FC<ContactModalProps> = ({
                                                              isOpen,
                                                              onClose,
                                                              leadId,
                                                              leadName,
                                                              onSuccess,
                                                          }) => {
    const [formData, setFormData] = useState({
        contactType: 'phone',
        result: '',
        notes: '',
        callbackDate: '',
        isSuccessful: false,
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.result) return;

        setLoading(true);
        try {
            await leadContacts.create({
                leadId,
                ...formData,
                isSuccessful: ['interested', 'converted'].includes(formData.result),
            });
            onSuccess();
            onClose();
            // Reset form
            setFormData({
                contactType: 'phone',
                result: '',
                notes: '',
                callbackDate: '',
                isSuccessful: false,
            });
        } catch (error) {
            alert('Erreur lors de l\'enregistrement du contact');
        } finally {
            setLoading(false);
        }
    };

    const showCallbackDate = formData.result === 'callback_requested' ||
        formData.result === 'no_answer' ||
        formData.result === 'busy';

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-bold mb-2">📞 Contacter le lead</h2>
                <p className="text-gray-600 mb-4">{leadName}</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Type de contact */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Type de contact
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            {CONTACT_TYPES.map((type) => (
                                <button
                                    key={type.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, contactType: type.value })}
                                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                                        formData.contactType === type.value
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    {type.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Résultat */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Résultat du contact *
                        </label>
                        <div className="space-y-2">
                            {CONTACT_RESULTS.map((result) => (
                                <button
                                    key={result.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, result: result.value })}
                                    className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                                        formData.result === result.value
                                            ? 'border-blue-500 ring-2 ring-blue-200'
                                            : 'border-gray-200 hover:border-gray-300'
                                    } ${result.color}`}
                                >
                                    {result.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Date de rappel si applicable */}
                    {showCallbackDate && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                {formData.result === 'callback_requested'
                                    ? 'Date de rappel demandée par le lead *'
                                    : 'Programmer un rappel'}
                            </label>
                            <input
                                type="datetime-local"
                                required={formData.result === 'callback_requested'}
                                value={formData.callbackDate}
                                onChange={(e) => setFormData({ ...formData, callbackDate: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    )}

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Notes / Commentaires
                        </label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Ex: Le lead souhaite être rappelé après 18h, intéressé par l'offre fibre..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            rows={4}
                        />
                    </div>

                    {/* Boutons */}
                    <div className="flex gap-3 pt-4 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !formData.result}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? 'Enregistrement...' : 'Enregistrer le contact'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};