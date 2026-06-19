import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CataloguePage from './pages/CataloguePage';
import PanierPage from './pages/PanierPage';
import OrderDetail, { OrdersListPage } from './pages/OrdersPage';
import ComptePage from './pages/ComptePage';

import './styles/global.css';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/catalogue" element={<ProtectedRoute><CataloguePage /></ProtectedRoute>} />
      <Route path="/panier" element={<ProtectedRoute><PanierPage /></ProtectedRoute>} />
      <Route path="/commandes" element={<ProtectedRoute><OrdersListPage /></ProtectedRoute>} />
      <Route path="/commandes/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
      <Route path="/compte" element={<ProtectedRoute><ComptePage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: { fontFamily: 'Inter, sans-serif', fontSize: 14 },
              success: { style: { background: 'var(--violet-950)', color: '#fff' } },
              error: { style: { background: '#fff', color: 'var(--danger)' } },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
