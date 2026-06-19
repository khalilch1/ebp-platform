import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Package, ChevronRight, AlertCircle, CheckCircle } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Topbar from '../components/layout/Topbar';
import { useCart } from '../context/CartContext';
import { ordersAPI } from '../utils/api';
import toast from 'react-hot-toast';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:3001';

function formatPrice(v) {
  return new Intl.NumberFormat('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v || 0) + ' DH';
}

export default function PanierPage() {
  const { items, updateQuantite, removeFromCart, clearCart, totalHT, totalTVA, totalTTC, nbArticles } = useCart();
  const [commentaire, setCommentaire] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderDone, setOrderDone] = useState(null);
  const navigate = useNavigate();

  const handleOrder = async () => {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const res = await ordersAPI.create({
        lignes: items.map(i => ({ reference: i.Reference, quantite: i.quantite })),
        commentaire,
      });
      setOrderDone(res.data.commande);
      clearCart();
      toast.success('Commande créée avec succès !', {
        style: { background: 'var(--violet-950)', color: '#fff' },
        duration: 4000,
      });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la création de la commande');
    } finally {
      setLoading(false);
    }
  };

  if (orderDone) {
    return (
      <AppLayout>
        <Topbar title="Commande confirmée" />
        <div className="page-wrapper" style={{ display: 'flex', justifyContent: 'center', padding: '60px 32px' }}>
          <div style={{ maxWidth: 500, width: '100%', textAlign: 'center' }}>
            <div style={{
              width: 72, height: 72,
              background: 'linear-gradient(135deg, var(--success), #34D399)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px',
              boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
            }}>
              <CheckCircle size={36} color="#fff" />
            </div>
            <h2 style={{ fontFamily: 'Sora', fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
              Commande enregistrée !
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
              Votre commande a été transmise et sera intégrée dans EBP.
            </p>

            <div className="card" style={{ textAlign: 'left', marginBottom: 24 }}>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  ['N° commande', orderDone.numeroCommande],
                  ['Montant HT', formatPrice(orderDone.montantHT)],
                  ['TVA', formatPrice(orderDone.montantTVA)],
                  ['Total TTC', formatPrice(orderDone.montantTTC)],
                  ['Fichier généré', orderDone.fichierGenere],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                    <span style={{ fontWeight: 600 }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => navigate('/commandes')}>
                Mes commandes
              </button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => navigate('/catalogue')}>
                Continuer les achats
              </button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Topbar title={`Mon panier${nbArticles > 0 ? ` (${nbArticles} article${nbArticles > 1 ? 's' : ''})` : ''}`} />
      <div className="page-wrapper">
        {items.length === 0 ? (
          <div className="empty-state" style={{ paddingTop: 80 }}>
            <div className="empty-state-icon"><ShoppingCart size={28} /></div>
            <h3>Panier vide</h3>
            <p>Ajoutez des articles depuis le catalogue pour passer une commande</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/catalogue')}>
              <Package size={16} /> Parcourir le catalogue
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
            {/* Liste articles */}
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Articles ({items.length})</h2>
                <button className="btn btn-ghost btn-sm" onClick={clearCart} style={{ color: 'var(--danger)' }}>
                  <Trash2 size={14} /> Vider
                </button>
              </div>
              <div>
                {items.map((item, idx) => (
                  <div key={item.Reference} style={{
                    display: 'flex', alignItems: 'center', gap: 16,
                    padding: '16px 24px',
                    borderBottom: idx < items.length - 1 ? '1px solid var(--border)' : 'none',
                  }}>
                    {/* Image */}
                    <div style={{
                      width: 56, height: 56, background: 'var(--surface-2)',
                      borderRadius: 8, overflow: 'hidden', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {item.ImagePath ? (
                        <img
                          src={item.ImagePath.startsWith('data:') || item.ImagePath.startsWith('http') ? item.ImagePath : `${API_BASE}/images/${item.ImagePath}`}
                          alt={item.Designation}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={e => { e.target.style.display = 'none'; }}
                        />
                      ) : (
                        <Package size={24} color="var(--violet-200)" />
                      )}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>
                        {item.Reference}
                      </div>
                      <div style={{ fontFamily: 'Sora', fontWeight: 600, fontSize: 14, marginTop: 2, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.Designation}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {formatPrice(item.PrixVente)} / {item.Unite || 'U'} · TVA {item.TauxTVA}%
                      </div>
                    </div>

                    {/* Qty */}
                    <div className="qty-control">
                      <button onClick={() => updateQuantite(item.Reference, item.quantite - (item.ConditionnementMin || 1))}>−</button>
                      <input
                        type="number"
                        value={item.quantite}
                        min={item.ConditionnementMin || 1}
                        step={item.ConditionnementMin || 1}
                        onChange={e => updateQuantite(item.Reference, parseFloat(e.target.value) || 1)}
                      />
                      <button onClick={() => updateQuantite(item.Reference, item.quantite + (item.ConditionnementMin || 1))}>+</button>
                    </div>

                    {/* Total ligne */}
                    <div style={{ textAlign: 'right', minWidth: 90 }}>
                      <div style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 15, color: 'var(--violet-700)' }}>
                        {formatPrice(item.PrixVente * item.quantite)}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>HT</div>
                    </div>

                    {/* Delete */}
                    <button className="btn btn-ghost" style={{ padding: 8 }} onClick={() => removeFromCart(item.Reference)}>
                      <Trash2 size={16} color="var(--danger)" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Récap + Validation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card">
                <div className="card-header"><h2 className="card-title">Récapitulatif</h2></div>
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    ['Sous-total HT', formatPrice(totalHT), false],
                    ['TVA', formatPrice(totalTVA), false],
                    ['Total TTC', formatPrice(totalTTC), true],
                  ].map(([label, value, bold]) => (
                    <div key={label} style={{
                      display: 'flex', justifyContent: 'space-between',
                      fontSize: bold ? 16 : 14,
                      fontWeight: bold ? 800 : 400,
                      color: bold ? 'var(--violet-700)' : 'var(--text-primary)',
                      paddingTop: bold ? 10 : 0,
                      borderTop: bold ? '1px solid var(--border)' : 'none',
                    }}>
                      <span style={{ color: bold ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{label}</span>
                      <span>{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-header"><h2 className="card-title">Commentaire</h2></div>
                <div className="card-body">
                  <textarea
                    className="form-textarea"
                    style={{ width: '100%' }}
                    placeholder="Instructions spéciales, références internes..."
                    value={commentaire}
                    onChange={e => setCommentaire(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>

              <div style={{
                background: 'rgba(108,53,222,0.06)',
                border: '1px solid rgba(108,53,222,0.15)',
                borderRadius: 10, padding: '12px 16px',
                display: 'flex', gap: 10, alignItems: 'flex-start',
              }}>
                <AlertCircle size={16} color="var(--violet-600)" style={{ marginTop: 1, flexShrink: 0 }} />
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  La commande sera générée et transmise automatiquement pour intégration dans EBP.
                </p>
              </div>

              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={handleOrder}
                disabled={loading || items.length === 0}
              >
                {loading ? <span className="spinner" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} /> : (
                  <>Valider la commande <ChevronRight size={18} /></>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
