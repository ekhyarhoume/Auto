import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { LogIn, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const { login }   = useAuth();
  const navigate    = useNavigate();

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Bienvenue, ${user.prenom} !`);
      navigate(user.role === 'admin' ? '/admin' : '/catalogue');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">AP</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>AutoParts</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Connectez-vous à votre compte</p>
        </div>

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Adresse email</label>
            <input type="email" name="email" placeholder="exemple@email.com" value={form.email} onChange={handle} required />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handle}
                required
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)', background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer' }}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading} style={{ marginTop: 8 }}>
            <LogIn size={16} />
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <hr className="divider" />
        <p style={{ textAlign:'center', fontSize:14, color:'var(--text-muted)' }}>
          Pas encore de compte ?{' '}
          <Link to="/register" style={{ color:'var(--violet-light)', fontWeight:600 }}>S'inscrire</Link>
        </p>

        {/* Demo credentials */}
        <div style={{ marginTop:20, background:'var(--bg-card2)', borderRadius:'var(--radius-md)', padding:14, fontSize:12, color:'var(--text-muted)' }}>
          <strong style={{ color:'var(--text-secondary)' }}>Comptes démo :</strong><br />
          Admin : admin@autoparts.dz / admin123<br />
          Client : mohamed.benali@gmail.com / client123
        </div>
      </div>
    </div>
  );
}
