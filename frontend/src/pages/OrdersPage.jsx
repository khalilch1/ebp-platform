import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ClipboardList, ChevronRight, ArrowLeft, Package, Download } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Topbar from '../components/layout/Topbar';
import { ordersAPI } from '../utils/api';

function formatPrice(v) {
  return new Intl.NumberFormat('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v || 0) + ' DH';
}
function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const STATUS_LABELS = {
  EN_ATTENTE: { label: 'En attente d\'intégration', cls: 'badge-warning', dot: '#F59E0B' },
  EN_COURS: { label: 'En cours', cls: 'badge-violet', dot: 'var(--violet-600)' },
  INTEGREE: { label: 'Intégrée dans EBP', cls: 'badge-success', dot: '#10B981' },
  ANNULEE: { label: 'Annulée', cls: 'badge-danger', dot: '#EF4444' },
};

// ── Détail commande ──
function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ordersAPI.getById(id).then(r => setOrder(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <AppLayout><Topbar title="Commande" /><div className="page-wrapper"><div className="empty-state"><div className="spinner" /></div></div></AppLayout>;
  if (!order) return <AppLayout><Topbar title="Commande" /><div className="page-wrapper"><div className="empty-state"><h3>Commande introuvable</h3></div></div></AppLayout>;

  const status = STATUS_LABELS[order.Statut] || { label: order.Statut, cls: 'badge-gray', dot: '#ccc' };

  return (
    <AppLayout>
      <Topbar title="Détail commande" />
      <div className="page-wrapper">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/commandes')}>
            <ArrowLeft size={14} /> Retour
          </button>
          <span className={`badge ${status.cls}`}>{status.label}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
          {/* Lignes */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Articles commandés</h2>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{order.lignes?.length || 0} ligne(s)</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Référence</th>
                    <th>Désignation</th>
                    <th>Qté</th>
                    <th>P.U. HT</th>
                    <th>TVA</th>
                    <th>Total HT</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.lignes || []).map(l => (
                    <tr key={l.Id}>
                      <td><code style={{ fontSize: 12, background: 'var(--surface-2)', padding: '2px 6px', borderRadius: 4 }}>{l.Reference}</code></td>
                      <td style={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.Designation}</td>
                      <td style={{ fontWeight: 600 }}>{l.Quantite}</td>
                      <td>{formatPrice(l.PrixUnitaire)}</td>
                      <td>{l.TauxTVA}%</td>
                      <td style={{ fontWeight: 700, color: 'var(--violet-700)' }}>{formatPrice(l.MontantHT)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Récap */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>N° Commande</div>
                  <div style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: 13, marginTop: 3 }}>{order.NumeroCommande}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>Date</div>
                  <div style={{ fontSize: 13, marginTop: 3 }}>{formatDate(order.DateCreationPlateforme)}</div>
                </div>
                {order.Commentaire && (
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>Commentaire</div>
                    <div style={{ fontSize: 13, marginTop: 3, fontStyle: 'italic' }}>{order.Commentaire}</div>
                  </div>
                )}
                <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />
                {[['Montant HT', formatPrice(order.MontantHT)], ['TVA', formatPrice(order.MontantTVA)], ['Total TTC', formatPrice(order.MontantTTC)]].map(([l, v], i) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: i === 2 ? 15 : 13, fontWeight: i === 2 ? 800 : 400, color: i === 2 ? 'var(--violet-700)' : 'var(--text-primary)' }}>
                    <span style={{ color: i === 2 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{l}</span>
                    <span>{v}</span>
                  </div>
                ))}
                <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Fichier : <code style={{ background: 'var(--surface-2)', padding: '1px 5px', borderRadius: 3, fontSize: 11 }}>{order.FichierGenere}</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

// ── Liste commandes ──
export function OrdersListPage() {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    ordersAPI.getAll({ page, limit: 10 }).then(r => {
      setCommandes(r.data.commandes);
      setPagination(r.data.pagination);
    }).catch(console.error).finally(() => setLoading(false));
  }, [page]);

  return (
    <AppLayout>
      <Topbar title="Mes commandes" />
      <div className="page-wrapper">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Historique des commandes</h2>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{pagination.total || 0} commande(s)</span>
          </div>
          <div className="table-wrap">
            {loading ? (
              <div className="empty-state"><div className="spinner" /></div>
            ) : commandes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><ClipboardList size={28} /></div>
                <h3>Aucune commande</h3>
                <p>Vos commandes apparaîtront ici</p>
                <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }} onClick={() => navigate('/catalogue')}>
                  <Package size={14} /> Passer une commande
                </button>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>N° Commande</th>
                    <th>Date</th>
                    <th>Articles</th>
                    <th>Montant HT</th>
                    <th>Total TTC</th>
                    <th>Statut</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {commandes.map(cmd => {
                    const status = STATUS_LABELS[cmd.Statut] || { label: cmd.Statut, cls: 'badge-gray' };
                    return (
                      <tr key={cmd.Id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/commandes/${cmd.Id}`)}>
                        <td>
                          <span style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: 12, color: 'var(--violet-700)' }}>
                            {cmd.NumeroCommande}
                          </span>
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          {new Date(cmd.DateCommande).toLocaleDateString('fr-FR')}
                        </td>
                        <td style={{ fontSize: 13 }}>—</td>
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

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button className="page-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>‹</button>
            {Array.from({ length: pagination.totalPages }, (_, i) => (
              <button key={i + 1} className={`page-btn ${page === i + 1 ? 'active' : ''}`} onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
            <button className="page-btn" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>›</button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default OrderDetail;
