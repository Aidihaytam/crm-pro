import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Leads } from './pages/Leads';
import { LeadDetail } from './pages/LeadDetail';
import { Users } from './pages/Users';

const PrivateRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ 
  children, 
  adminOnly = false 
}) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="flex items-center justify-center h-screen">Chargement...</div>;
  
  if (!user) return <Navigate to="/login" />;
  
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/leads" />;
  }
  
  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/leads"
            element={
              <PrivateRoute>
                <Leads />
              </PrivateRoute>
            }
          />
          <Route
            path="/leads/:id"
            element={
              <PrivateRoute>
                <LeadDetail />
              </PrivateRoute>
            }
          />
            <Route
                path="/prospects"
                element={
                    <PrivateRoute>
                        <div className="p-8 text-2xl">Page prospects (à venir)</div>
                    </PrivateRoute>
                }
            />
          <Route
            path="/clients"
            element={
              <PrivateRoute>
                <div className="p-8 text-2xl">Page Clients (à venir)</div>
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <div className="p-8 text-2xl">Dashboard (à venir)</div>
              </PrivateRoute>
            }
          />
          <Route
            path="/users"
            element={
              <PrivateRoute adminOnly>
                <Users />
              </PrivateRoute>
            }
          />
          <Route path="/" element={<Navigate to="/leads" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
