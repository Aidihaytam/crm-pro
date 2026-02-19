import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { auth } from '../services/api';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; firstName: string; lastName: string }) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isAdmin: boolean;
  isCommercial: boolean;
  userProductName: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // CORRECTION : utiliser 'access_token' au lieu de 'token'
    const token = localStorage.getItem('access_token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        console.log('DEBUG - User chargé depuis localStorage:', parsedUser);
        console.log('DEBUG - productName:', parsedUser.productName);
        setUser(parsedUser);
      } catch (e) {
        console.error('Erreur parsing user:', e);
        localStorage.removeItem('user');
        localStorage.removeItem('access_token'); // CORRECTION ici aussi
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await auth.login(email, password);
    const { access_token, user } = response.data;

    console.log('DEBUG - Login response user:', user);
    console.log('DEBUG - productName reçu:', user.productName);

    // CORRECTION : utiliser 'access_token' au lieu de 'token'
    localStorage.setItem('access_token', access_token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };

  const register = async (data: { email: string; password: string; firstName: string; lastName: string }) => {
    const response = await auth.register(data);
    const { access_token, user } = response.data;
    // CORRECTION : utiliser 'access_token' au lieu de 'token'
    localStorage.setItem('access_token', access_token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };

  const logout = () => {
    // CORRECTION : utiliser 'access_token' au lieu de 'token'
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    logout,
    isLoading,
    isAdmin: user?.role === 'admin',
    isCommercial: user?.role === 'commercial',
    userProductName: user?.productName || null,
  };

  return (
      <AuthContext.Provider value={value}>
        {children}
      </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};