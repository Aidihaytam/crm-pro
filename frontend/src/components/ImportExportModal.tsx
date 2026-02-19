import React, { useState, useRef } from 'react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
                                                                      isOpen,
                                                                      onClose,
                                                                      onImportSuccess
                                                                    }) => {
  const { userProductName } = useAuth();
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success?: number; errors?: string[]; message?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      const response = await api.get('/leads/export/csv', {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `leads_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Erreur lors de l\'export');
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/leads/import/csv', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(response.data);
      onImportSuccess();
    } catch (error: any) {
      setResult({
        message: 'Erreur lors de l\'import',
        errors: [error.response?.data?.message || error.message]
      });
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const headers = 'NomComplet;Adresse;Telephone;Email;Entreprise;Source;Produit\n';
    const example = 'Jean Dupont;123 rue Paris;0612345678;jean@email.com;Ma Société;web;Orange\n';
    const csvContent = headers + example;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'template_import_leads.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 w-full max-w-lg">
          <h2 className="text-2xl font-bold mb-6">Import / Export</h2>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b">
            <button
                onClick={() => setActiveTab('export')}
                className={`pb-2 px-4 ${activeTab === 'export' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
            >
              📥 Export
            </button>
            <button
                onClick={() => setActiveTab('import')}
                className={`pb-2 px-4 ${activeTab === 'import' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
            >
              📤 Import
            </button>
          </div>

          {activeTab === 'export' ? (
              <div className="space-y-4">
                <p className="text-gray-600">
                  Exportez tous vos leads au format CSV pour les utiliser dans Excel ou les sauvegarder.
                </p>
                <button
                    onClick={handleExport}
                    className="w-full px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center justify-center gap-2"
                >
                  <span>📥</span>
                  <span>Télécharger le fichier CSV</span>
                </button>
              </div>
          ) : (
              <div className="space-y-4">
                <p className="text-gray-600">
                  Importez des leads depuis un fichier CSV. Téléchargez d'abord le modèle ci-dessous.
                </p>

                <button
                    onClick={downloadTemplate}
                    className="text-blue-600 hover:text-blue-800 underline text-sm"
                >
                  📄 Télécharger le modèle CSV
                </button>

                <form onSubmit={handleImport} className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept=".csv"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="hidden"
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-blue-600 hover:text-blue-800"
                    >
                      {file ? file.name : '📁 Cliquez pour sélectionner un fichier CSV'}
                    </button>
                  </div>

                  {result && (
                      <div className={`p-4 rounded-md ${result.errors?.length ? 'bg-yellow-50' : 'bg-green-50'}`}>
                        <p className="font-medium">{result.message}</p>
                        {result.success !== undefined && (
                            <p className="text-green-700">{result.success} lead(s) importé(s)</p>
                        )}
                        {result.errors && result.errors.length > 0 && (
                            <div className="mt-2">
                              <p className="text-sm font-medium text-yellow-800">Erreurs:</p>
                              <ul className="text-sm text-yellow-700 list-disc list-inside max-h-32 overflow-y-auto">
                                {result.errors.map((err, i) => (
                                    <li key={i}>{err}</li>
                                ))}
                              </ul>
                            </div>
                        )}
                      </div>
                  )}

                  <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                      Annuler
                    </button>
                    <button
                        type="submit"
                        disabled={!file || loading}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loading ? 'Import en cours...' : 'Importer'}
                    </button>
                  </div>
                </form>
              </div>
          )}

          {activeTab === 'export' && (
              <div className="mt-6 flex justify-end">
                <button
                    onClick={onClose}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Fermer
                </button>
              </div>
          )}
        </div>
      </div>
  );
};