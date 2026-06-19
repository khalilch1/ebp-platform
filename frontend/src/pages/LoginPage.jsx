import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Connexion réussie');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || 'Erreur de connexion';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, var(--violet-950) 0%, var(--violet-900) 40%, #3D0F7A 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative circles */}
      <div style={{
        position: 'absolute', top: -120, right: -120,
        width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)',
        borderRadius: '50%',
      }} />
      <div style={{
        position: 'absolute', bottom: -80, left: -80,
        width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(108,53,222,0.3) 0%, transparent 70%)',
        borderRadius: '50%',
      }} />

      <div style={{
        background: 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 20,
        padding: '48px 40px',
        width: '100%',
        maxWidth: 420,
        position: 'relative',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56,
            background: 'linear-gradient(135deg, var(--violet-600), var(--violet-400))',
            borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 8px 24px rgba(139,92,246,0.5)',
          }}>
            <Zap size={28} color="#fff" />
          </div>
          <h1 style={{
            fontFamily: 'Sora, sans-serif',
            fontSize: 26, fontWeight: 800, color: '#fff',
            letterSpacing: '-0.5px',
          }}>
            EBP<span style={{ color: 'var(--violet-400)' }}>Order</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 6 }}>
            Plateforme de passation de commandes
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>
              Adresse e-mail
            </label>
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="votre@email.fr"
              autoComplete="email"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ color: 'rgba(255,255,255,0.7)' }}>
              Mot de passe
            </label>
            <div style={{ position: 'relative' }}>
              <input
                className="form-input"
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff',
                  width: '100%',
                  paddingRight: 44,
                }}
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                style={{
                  position: 'absolute', right: 12, top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.4)',
                  display: 'flex', alignItems: 'center',
                }}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !email || !password}
            className="btn btn-primary btn-full btn-lg"
            style={{ marginTop: 8 }}
          >
            {loading ? <span className="spinner" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} /> : (
              <>
                <LogIn size={18} />
                Se connecter
              </>
            )}
          </button>
        </form>

        {/* Bandeau démo */}
        <div style={{
          marginTop: 24,
          background: 'rgba(139,92,246,0.15)',
          border: '1px solid rgba(139,92,246,0.4)',
          borderRadius: 10,
          padding: '12px 16px',
        }}>
          <p style={{ color: 'var(--violet-300)', fontSize: 11, fontWeight: 700, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            Mode démo
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, margin: 0 }}>
              Email : <span style={{ color: '#fff', fontWeight: 600 }}>demo@societe.fr</span>
            </p>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, margin: 0 }}>
              Mot de passe : <span style={{ color: '#fff', fontWeight: 600 }}>demo1234</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => { setEmail('demo@societe.fr'); setPassword('demo1234'); }}
            style={{
              marginTop: 8, background: 'rgba(139,92,246,0.3)', border: '1px solid rgba(139,92,246,0.5)',
              color: 'var(--violet-200)', borderRadius: 6, padding: '4px 10px', fontSize: 11,
              cursor: 'pointer', fontWeight: 600,
            }}
          >
            Remplir automatiquement
          </button>
        </div>

        <p style={{
          color: 'rgba(255,255,255,0.25)',
          fontSize: 11, textAlign: 'center', marginTop: 16,
        }}>
          Accès réservé aux clients autorisés · EBPOrder v1.0
        </p>
      </div>
    </div>
  );
}
