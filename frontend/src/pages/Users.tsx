import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { UserModal } from '../components/UserModal';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrateur',
  manager: 'Manager',
  commercial: 'Commercial',
  operateur: 'Opérateur',
};

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-800',
  manager: 'bg-blue-100 text-blue-800',
  commercial: 'bg-green-100 text-green-800',
  operateur: 'bg-orange-100 text-orange-800',
};

export const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (user: User) => {
    const action = user.isActive ? 'desactiver' : 'activer';
    const consequence = user.isActive ? 'Il ne pourra plus se connecter.' : 'Il pourra a nouveau se connecter.';
    
    if (!window.confirm(
      'Voulez-vous ' + action + ' l\'utilisateur ' + user.firstName + ' ' + user.lastName + ' ?\n\n' + consequence
    )) return;
    
    setTogglingId(user.id);
    
    try {
      await api.patch('/users/' + user.id + '/status', { isActive: !user.isActive });
      fetchUsers();
    } catch (error: any) {
      console.error('Erreur:', error);
      alert('Erreur: ' + (error.response?.data?.message || 'Impossible de modifier le statut'));
    } finally {
      setTogglingId(null);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return (firstName[0] + lastName[0]).toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Utilisateurs</h1>
          <p className="text-gray-500 mt-1">{users.length} utilisateur(s)</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <span>+</span>
          Nouvel Utilisateur
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Utilisateur
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user.id} className={user.isActive ? 'hover:bg-gray-50' : 'hover:bg-gray-50 bg-gray-50'}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className={'flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center font-semibold ' + (user.isActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-300 text-gray-500')}>
                      {getInitials(user.firstName, user.lastName)}
                    </div>
                    <div className="ml-4">
                      <div className={'text-sm font-medium ' + (user.isActive ? 'text-gray-900' : 'text-gray-500')}>
                        {user.firstName} {user.lastName}
                        {!user.isActive && <span className="ml-2 text-xs text-red-500">(Desactive)</span>}
                      </div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {user.phone || '-'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={'px-2 inline-flex text-xs leading-5 font-semibold rounded-full ' + (ROLE_COLORS[user.role] || 'bg-gray-100 text-gray-800')}>
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={'px-2 inline-flex text-xs leading-5 font-semibold rounded-full ' + (user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')}>
                    {user.isActive ? 'Actif' : 'Inactif'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => handleEdit(user)}
                      className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                      title="Modifier"
                    >
                      <span>✏️</span>
                    </button>
                    <button
                      onClick={() => handleToggleStatus(user)}
                      disabled={togglingId === user.id}
                      className={'p-2 rounded transition-colors ' + (user.isActive ? 'text-red-600 hover:text-red-900 hover:bg-red-50' : 'text-green-600 hover:text-green-900 hover:bg-green-50')}
                      title={user.isActive ? 'Desactiver' : 'Activer'}
                    >
                      {togglingId === user.id ? (
                        <span className="animate-spin inline-block">⏳</span>
                      ) : user.isActive ? (
                        <span>🚫</span>
                      ) : (
                        <span>✅</span>
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {users.length === 0 && (
          <div className="text-center py-12">
            <span className="text-4xl">👤</span>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun utilisateur</h3>
            <p className="mt-1 text-sm text-gray-500">Commencez par creer un nouvel utilisateur.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={selectedUser}
        onSuccess={fetchUsers}
      />
    </div>
  );
};
