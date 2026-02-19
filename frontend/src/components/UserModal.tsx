import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: string;
  isActive: boolean;
  productName?: string;
  managerId?: number;
}

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSuccess: () => void;
}

const ROLES = [
  { value: 'admin', label: 'Administrateur' },
  { value: 'manager', label: 'Manager' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'operateur', label: 'Opérateur' },
];

const PRODUCTS = [
  { name: 'Orange', color: '#FF6600' },
  { name: 'Maroc Telecom', color: '#0066CC' },
];

export const UserModal: React.FC<UserModalProps> = ({ isOpen, onClose, user, onSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    role: 'commercial',
    productName: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email,
        password: '',
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone || '',
        role: user.role,
        productName: user.productName || '',
      });
    } else {
      setFormData({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        phone: '',
        role: 'commercial',
        productName: '',
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // DEBUG
    console.log('DEBUG - FormData:', formData);
    console.log('DEBUG - productName envoyé:', formData.productName);
    console.log('DEBUG - role:', formData.role);

    try {
      const dataToSend: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        role: formData.role,
        productName: formData.productName || null,
      };

      // DEBUG
      console.log('DEBUG - dataToSend:', dataToSend);

      if (user) {
        await api.patch('/users/' + user.id, dataToSend);
        if (formData.password) {
          await api.patch('/users/' + user.id + '/password', { password: formData.password });
        }
      } else {
        await api.post('/users', {
          ...dataToSend,
          email: formData.email,
          password: formData.password,
        });
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      console.error('DEBUG - Erreur:', error.response?.data);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const needsProduct = formData.role === 'commercial';
  const isProductSelected = formData.productName !== '';

  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
          <h2 className="text-2xl font-bold mb-6">
            {user ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
          </h2>

          {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
                {error}
              </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Prénom *
                </label>
                <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Nom *
                </label>
                <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email *
              </label>
              <input
                  type="email"
                  required
                  disabled={!!user}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              />
              {user && <p className="text-xs text-gray-500 mt-1">L'email ne peut pas être modifié</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Téléphone
              </label>
              <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="06 12 34 56 78"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Rôle *
              </label>
              <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value, productName: '' })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                {ROLES.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                ))}
              </select>
            </div>

            {needsProduct && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Produit assigné *
                  </label>
                  <select
                      required={needsProduct}
                      value={formData.productName}
                      onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                      className={'mt-1 block w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ' + (!isProductSelected ? 'border-red-300 bg-red-50' : 'border-gray-300')}
                  >
                    <option value="">Sélectionnez un produit</option>
                    {PRODUCTS.map((product) => (
                        <option key={product.name} value={product.name}>
                          {product.name}
                        </option>
                    ))}
                  </select>
                  {!isProductSelected && (
                      <p className="text-xs text-red-500 mt-1">
                        Un commercial doit avoir un produit assigné
                      </p>
                  )}
                  {isProductSelected && PRODUCTS.find(p => p.name === formData.productName) && (
                      <div className="flex items-center gap-2 mt-2">
                  <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: PRODUCTS.find(p => p.name === formData.productName)?.color }}
                  ></span>
                        <span className="text-xs text-gray-600">
                    Ce commercial ne verra que les leads de ce produit
                  </span>
                      </div>
                  )}
                </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Mot de passe {user ? '(laisser vide pour ne pas changer)' : '*'}
              </label>
              <input
                  type="password"
                  required={!user}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder={user ? '••••••••' : 'Minimum 6 caractères'}
                  minLength={6}
              />
            </div>

            <div className="flex gap-4 mt-6 pt-4 border-t">
              <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                  type="submit"
                  disabled={loading || (needsProduct && !isProductSelected)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Enregistrement...' : (user ? 'Modifier' : 'Créer')}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
};