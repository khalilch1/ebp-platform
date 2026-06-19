import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ClipboardList, TrendingUp, Clock, ChevronRight, ShoppingCart } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Topbar from '../components/layout/Topbar';
import { useAuth } from '../context/AuthContext';
import { clientAPI, ordersAPI } from '../utils/api';

function formatPrice(v) {
  return new Intl.NumberFormat('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v || 0) + ' DH';
}
function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

const STATUS_LABELS = {
  EN_ATTENTE: { label: 'En attente', cls: 'badge-warning' },
  EN_COURS: { label: 'En cours', cls: 'badge-violet' },
  INTEGREE: { label: 'Intégrée EBP', cls: 'badge-success' },
  ANNULEE: { label: 'Annulée', cls: 'badge-danger' },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      clientAPI.getProfile(),
      ordersAPI.getAll({ limit: 5 }),
    ]).then(([profileRes, ordersRes]) => {
      setProfile(profileRes.data);
      setRecentOrders(ordersRes.data.commandes);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const stats = profile?.stats || {};

  return (
    <AppLayout>
      <Topbar title={`Bonjour, ${user?.nomSociete?.split(' ')[0] || 'Client'} 👋`} />
      <div className="page-wrapper">

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 28 }}>
          <div className="stat-card">
            <div className="stat-icon violet"><ClipboardList size={20} /></div>
            <div>
              <div className="stat-value">{loading ? '—' : stats.nb_commandes || 0}</div>
              <div className="stat-label">Commandes passées</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon success"><TrendingUp size={20} /></div>
            <div>
              <div className="stat-value" style={{ fontSize: 18 }}>
                {loading ? '—' : formatPrice(stats.total_ht)}
              </div>
              <div className="stat-label">Total HT commandé</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon warning"><Clock size={20} /></div>
            <div>
              <div className="stat-value" style={{ fontSize: 16 }}>
                {loading ? '—' : formatDate(stats.derniere_commande)}
              </div>
              <div className="stat-label">Dernière commande</div>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 28 }}>
          <button
            className="card"
            onClick={() => navigate('/catalogue')}
            style={{
              border: 'none', cursor: 'pointer', padding: 24,
              display: 'flex', alignItems: 'center', gap: 16,
              background: 'linear-gradient(135deg, var(--violet-600) 0%, var(--violet-500) 100%)',
              color: '#fff', textAlign: 'left', transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{
              width: 48, height: 48, background: 'rgba(255,255,255,0.2)',
              borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Package size={24} color="#fff" />
            </div>
            <div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 15, marginBottom: 3 }}>
                Parcourir le catalogue
              </div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>Découvrez vos articles disponibles</div>
            </div>
            <ChevronRight size={20} style={{ marginLeft: 'auto', opacity: 0.7 }} />
          </button>

          <button
            className="card"
            onClick={() => navigate('/commandes')}
            style={{
              border: '1px solid var(--border)', cursor: 'pointer', padding: 24,
              display: 'flex', alignItems: 'center', gap: 16,
              background: 'var(--surface)', textAlign: 'left', transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = 'var(--violet-300)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
          >
            <div style={{
              width: 48, height: 48, background: 'var(--violet-100)',
              borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <ShoppingCart size={24} color="var(--violet-600)" />
            </div>
            <div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 15, marginBottom: 3, color: 'var(--text-primary)' }}>
                Mes commandes
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Suivez vos commandes en cours</div>
            </div>
            <ChevronRight size={20} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
          </button>
        </div>

        {/* Recent orders */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Commandes récentes</h2>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/commandes')}>
              Voir tout
            </button>
          </div>
          <div className="table-wrap">
            {loading ? (
              <div className="empty-state"><div className="spinner" /></div>
            ) : recentOrders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><ClipboardList size={28} /></div>
                <h3>Aucune commande</h3>
                <p>Vos commandes apparaîtront ici une fois passées</p>
                <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }} onClick={() => navigate('/catalogue')}>
                  Passer une commande
                </button>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>N° Commande</th>
                    <th>Date</th>
                    <th>Montant HT</th>
                    <th>Montant TTC</th>
                    <th>Statut</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(cmd => {
                    const status = STATUS_LABELS[cmd.Statut] || { label: cmd.Statut, cls: 'badge-gray' };
                    return (
                      <tr key={cmd.Id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/commandes/${cmd.Id}`)}>
                        <td>
                          <span style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: 13 }}>
                            {cmd.NumeroCommande}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{formatDate(cmd.DateCommande)}</td>
                        <td style={{ fontWeight: 600 }}>{formatPrice(cmd.MontantHT)}</td>
                        <td style={{ fontWeight: 700, color: 'var(--violet-700)' }}>{formatPrice(cmd.MontantTTC)}</td>
                        <td><span className={`badge ${status.cls}`}>{status.label}</span></td>
                        <td><ChevronRight size={16} color="var(--text-muted)" /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Client info */}
        {profile && (
          <div className="card" style={{ marginTop: 20 }}>
            <div className="card-header">
              <h2 className="card-title">Informations compte</h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                {[
                  ['Code client', profile.CodeClient],
                  ['Raison sociale', profile.Nom],
                  ['Adresse', profile.Adresse],
                  ['Ville', `${profile.CodePostal || ''} ${profile.Ville || ''}`],
                  ['Téléphone', profile.Telephone],
                  ['E-mail', profile.Email],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600, marginBottom: 3 }}>{label}</div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{value || '—'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
