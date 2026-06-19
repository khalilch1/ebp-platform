import React, { useState } from 'react';
import { User, Lock, CheckCircle } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Topbar from '../components/layout/Topbar';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function ComptePage() {
  const { user } = useAuth();
  const [current, setCurrent] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChangePwd = async (e) => {
    e.preventDefault();
    if (newPwd !== confirm) { toast.error('Les mots de passe ne correspondent pas'); return; }
    if (newPwd.length < 8) { toast.error('Le mot de passe doit faire au moins 8 caractères'); return; }
    setLoading(true);
    try {
      await authAPI.changePassword(current, newPwd);
      toast.success('Mot de passe mis à jour');
      setCurrent(''); setNewPwd(''); setConfirm('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <Topbar title="Mon compte" />
      <div className="page-wrapper" style={{ maxWidth: 700 }}>
        {/* Profil */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={18} color="var(--violet-600)" /> Informations
            </h2>
          </div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {[
                ['Raison sociale', user?.nomSociete],
                ['Code client', user?.codeClient],
                ['E-mail', user?.email],
                ['Téléphone', user?.telephone || '—'],
                ['Adresse', user?.adresse || '—'],
                ['Ville', user?.ville ? `${user.codePostal || ''} ${user.ville}` : '—'],
              ].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600, marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Changer mot de passe */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lock size={18} color="var(--violet-600)" /> Changer le mot de passe
            </h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleChangePwd} style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 380 }}>
              <div className="form-group">
                <label className="form-label">Mot de passe actuel</label>
                <input className="form-input" type="password" value={current} onChange={e => setCurrent(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Nouveau mot de passe</label>
                <input className="form-input" type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)} required minLength={8} />
              </div>
              <div className="form-group">
                <label className="form-label">Confirmer le nouveau mot de passe</label>
                <input className="form-input" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ alignSelf: 'flex-start' }}>
                {loading ? <span className="spinner" style={{ width: 16, height: 16, borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} /> : (
                  <><CheckCircle size={15} /> Mettre à jour</>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
