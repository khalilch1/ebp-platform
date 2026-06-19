import React from 'react';
import { Search, ShoppingCart, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

export default function Topbar({ title, searchValue, onSearch }) {
  const { nbArticles } = useCart();
  const navigate = useNavigate();

  return (
    <header className="topbar">
      <h1 className="topbar-title">{title}</h1>

      {onSearch !== undefined && (
        <div className="topbar-search">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher un article, une référence..."
            value={searchValue || ''}
            onChange={e => onSearch(e.target.value)}
          />
        </div>
      )}

      <div className="topbar-actions">
        <button
          className="btn btn-ghost"
          style={{ position: 'relative' }}
          onClick={() => navigate('/panier')}
          title="Mon panier"
        >
          <ShoppingCart size={20} />
          {nbArticles > 0 && (
            <span style={{
              position: 'absolute', top: 4, right: 4,
              background: 'var(--violet-600)', color: '#fff',
              fontSize: 10, fontWeight: 700,
              width: 16, height: 16, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{nbArticles > 9 ? '9+' : nbArticles}</span>
          )}
        </button>
      </div>
    </header>
  );
}
