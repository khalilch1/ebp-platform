import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, ClipboardList,
  User, LogOut, Zap, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { nbArticles } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Déconnexion réussie');
    navigate('/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Tableau de bord', path: '/dashboard' },
    { icon: Package, label: 'Catalogue', path: '/catalogue' },
    { icon: ShoppingCart, label: 'Mon panier', path: '/panier', badge: nbArticles > 0 ? nbArticles : null },
    { icon: ClipboardList, label: 'Mes commandes', path: '/commandes' },
    { icon: User, label: 'Mon compte', path: '/compte' },
  ];

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="brand">
          <div className="brand-icon">
            <Zap size={18} color="#fff" />
          </div>
          EBP<span>Order</span>
        </div>
      </div>

      {/* Client info */}
      {user && (
        <div className="sidebar-client">
          <div className="client-label">Connecté en tant que</div>
          <div className="client-name">{user.nomSociete || user.email}</div>
          <div className="client-code">Code client : {user.codeClient}</div>
        </div>
      )}

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map(({ icon: Icon, label, path, badge }) => (
          <button
            key={path}
            className={`nav-item ${location.pathname.startsWith(path) ? 'active' : ''}`}
            onClick={() => navigate(path)}
          >
            <Icon size={18} className="nav-icon" />
            <span style={{ flex: 1 }}>{label}</span>
            {badge != null && <span className="nav-badge">{badge}</span>}
            {location.pathname.startsWith(path) && !badge && (
              <ChevronRight size={14} style={{ opacity: 0.5 }} />
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <button className="nav-item" onClick={handleLogout}>
          <LogOut size={18} className="nav-icon" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
