import React, { useEffect, useState } from 'react';
import { leads } from '../services/api';
import { ContactStats } from '../types';

export const ContactDashboard: React.FC = () => {
    const [stats, setStats] = useState<ContactStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const response = await leads.getContactStats();
            setStats(response.data);
        } catch (error) {
            console.error('Erreur chargement stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !stats) return <div className="p-4">Chargement...</div>;

    const cards = [
        {
            label: 'À contacter',
            value: stats.toContact,
            color: 'bg-blue-500',
            icon: '📞',
            description: 'Leads jamais contactés ou à rappeler'
        },
        {
            label: 'Rappels en attente',
            value: stats.pendingCallbacks,
            color: 'bg-orange-500',
            icon: '⏰',
            description: 'Rappels programmés à faire'
        },
        {
            label: 'Contactés',
            value: stats.contacted,
            color: 'bg-green-500',
            icon: '✅',
            description: 'Contacts réussis'
        },
        {
            label: 'Injoignables',
            value: stats.unreachable,
            color: 'bg-red-500',
            icon: '🚫',
            description: 'Numéros erronés ou pas intéressés'
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {cards.map((card) => (
                <div key={card.label} className="bg-white rounded-lg shadow p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-3xl">{card.icon}</span>
                        <span className={`text-2xl font-bold ${card.color.replace('bg-', 'text-')}`}>
              {card.value}
            </span>
                    </div>
                    <h3 className="font-semibold text-gray-800">{card.label}</h3>
                    <p className="text-sm text-gray-500 mt-1">{card.description}</p>
                    <div className={`mt-3 h-2 rounded-full ${card.color} bg-opacity-20`}>
                        <div
                            className={`h-full rounded-full ${card.color}`}
                            style={{ width: `${stats.total ? (card.value / stats.total) * 100 : 0}%` }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
};