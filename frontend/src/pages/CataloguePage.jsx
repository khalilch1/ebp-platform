import React, { useState, useEffect, useCallback } from 'react';
import { Package, Plus, Check, Filter, X } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Topbar from '../components/layout/Topbar';
import { productsAPI } from '../utils/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:3001';

function formatPrice(v) {
  return new Intl.NumberFormat('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v || 0) + ' DH';
}

function ProductCard({ article, onAdd }) {
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(article.ConditionnementMin || 1);

  const handleAdd = (e) => {
    e.stopPropagation();
    onAdd(article, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const stockClass = article.Stock > 10 ? 'in-stock' : article.Stock > 0 ? 'low-stock' : 'no-stock';
  const stockLabel = article.Stock > 10 ? 'En stock' : article.Stock > 0 ? `Stock limité (${article.Stock})` : 'Rupture';

  return (
    <div className="product-card">
      <div className="product-img">
        {article.ImagePath ? (
          <img
            src={article.ImagePath.startsWith('data:') || article.ImagePath.startsWith('http') ? article.ImagePath : `${API_BASE}/images/${article.ImagePath}`}
            alt={article.Designation}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
          />
        ) : null}
        <div className="product-img-placeholder" id={`ph-${article.Id}`} style={{ display: article.ImagePath ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
          <Package size={48} color="var(--violet-200)" />
        </div>
        {article.Famille && (
          <span className="product-famille-badge">{article.Famille}</span>
        )}
      </div>

      <div className="product-info">
        <div className="product-ref">{article.Reference}</div>
        <div className="product-name">{article.Designation}</div>

        <div className="product-price-row" style={{ marginTop: 8 }}>
          <div>
            <div className="product-price">
              {formatPrice(article.PrixVente)}
              <span className="product-price-unit"> /{article.Unite || 'U'}</span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              TVA {article.TauxTVA}%
            </div>
          </div>
          <span className={`product-stock ${stockClass}`}>{stockLabel}</span>
        </div>

        {/* Qty + Add */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
          <div className="qty-control">
            <button onClick={e => { e.stopPropagation(); setQty(q => Math.max(article.ConditionnementMin || 1, q - (article.ConditionnementMin || 1))); }}>−</button>
            <input
              type="number"
              value={qty}
              min={article.ConditionnementMin || 1}
              step={article.ConditionnementMin || 1}
              onChange={e => setQty(Math.max(article.ConditionnementMin || 1, parseFloat(e.target.value) || 1))}
              onClick={e => e.stopPropagation()}
            />
            <button onClick={e => { e.stopPropagation(); setQty(q => q + (article.ConditionnementMin || 1)); }}>+</button>
          </div>
          <button
            className="product-add-btn"
            style={{ flex: 1, background: added ? 'var(--success)' : undefined }}
            onClick={handleAdd}
          >
            {added ? <><Check size={14} /> Ajouté</> : <><Plus size={14} /> Ajouter</>}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CataloguePage() {
  const [articles, setArticles] = useState([]);
  const [familles, setFamilles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [famille, setFamille] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const { addToCart } = useCart();

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productsAPI.getAll({ search, famille, page, limit: 24 });
      setArticles(res.data.articles);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, famille, page]);

  useEffect(() => { loadArticles(); }, [loadArticles]);

  useEffect(() => {
    productsAPI.getFamilles().then(res => setFamilles(res.data)).catch(console.error);
  }, []);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleAdd = (article, qty) => {
    addToCart(article, qty);
    toast.success(`${article.Designation} ajouté au panier`, {
      icon: '🛒',
      style: { borderRadius: 10, background: 'var(--violet-950)', color: '#fff' },
    });
  };

  return (
    <AppLayout>
      <Topbar title="Catalogue" searchValue={search} onSearch={(v) => { setSearch(v); setPage(1); }} />
      <div className="page-wrapper" style={{ display: 'flex', gap: 24 }}>

        {/* Filtres sidebar */}
        <aside style={{
          width: 220, flexShrink: 0,
          display: window.innerWidth < 900 && !showFilters ? 'none' : 'block',
        }}>
          <div className="card" style={{ position: 'sticky', top: 80 }}>
            <div className="card-header" style={{ padding: '16px 20px' }}>
              <span className="card-title" style={{ fontSize: 14 }}>Filtres</span>
              {famille && (
                <button className="btn btn-ghost btn-sm" onClick={() => { setFamille(''); setPage(1); }}>
                  <X size={14} /> Effacer
                </button>
              )}
            </div>
            <div style={{ padding: '12px 16px' }}>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 8 }}>
                Famille
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <button
                  onClick={() => { setFamille(''); setPage(1); }}
                  style={{
                    textAlign: 'left', padding: '8px 10px', borderRadius: 6,
                    border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                    background: !famille ? 'var(--violet-100)' : 'transparent',
                    color: !famille ? 'var(--violet-700)' : 'var(--text-secondary)',
                    transition: 'all 0.1s',
                  }}
                >
                  Toutes les familles
                </button>
                {familles.map(f => (
                  <button
                    key={f.Famille}
                    onClick={() => { setFamille(f.Famille); setPage(1); }}
                    style={{
                      textAlign: 'left', padding: '8px 10px', borderRadius: 6,
                      border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                      background: famille === f.Famille ? 'var(--violet-100)' : 'transparent',
                      color: famille === f.Famille ? 'var(--violet-700)' : 'var(--text-secondary)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}
                  >
                    {f.Famille}
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{f.nb_articles}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Grille articles */}
        <div style={{ flex: 1 }}>
          {/* Info barre */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {loading ? 'Chargement...' : `${pagination.total || 0} article(s) trouvé(s)`}
              {famille && <> · Famille : <strong style={{ color: 'var(--violet-600)' }}>{famille}</strong></>}
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
              <div className="spinner" style={{ width: 40, height: 40 }} />
            </div>
          ) : articles.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Package size={28} /></div>
              <h3>Aucun article trouvé</h3>
              <p>Essayez avec d'autres mots-clés ou modifiez les filtres</p>
            </div>
          ) : (
            <div className="products-grid">
              {articles.map(article => (
                <ProductCard key={`${article.Reference}-${article.Id}`} article={article} onAdd={handleAdd} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>‹</button>
              {Array.from({ length: Math.min(7, pagination.totalPages) }, (_, i) => {
                const p = i + 1;
                return (
                  <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>
                    {p}
                  </button>
                );
              })}
              {pagination.totalPages > 7 && <span style={{ color: 'var(--text-muted)' }}>…</span>}
              <button className="page-btn" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>›</button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
