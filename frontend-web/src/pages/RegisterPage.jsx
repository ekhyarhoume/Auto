import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { UserPlus } from 'lucide-react';

export default function RegisterPage() {
  const [form, setForm] = useState({ nom:'', prenom:'', email:'', password:'', telephone:'', ville:'' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Compte créé avec succès !');
      navigate('/catalogue');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 480 }}>
        <div className="auth-logo">
          <div className="logo-icon">AP</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Créer un compte</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Rejoignez AutoParts dès maintenant</p>
        </div>

        <form onSubmit={submit}>
          <div className="form-row">
            <div className="form-group">
              <label>Prénom</label>
              <input name="prenom" placeholder="Mohamed" value={form.prenom} onChange={handle} required />
            </div>
            <div className="form-group">
              <label>Nom</label>
              <input name="nom" placeholder="Benali" value={form.nom} onChange={handle} required />
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" placeholder="email@exemple.com" value={form.email} onChange={handle} required />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input type="password" name="password" placeholder="Min. 6 caractères" value={form.password} onChange={handle} required minLength={6} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Téléphone</label>
              <input name="telephone" placeholder="06xx xxx xxx" value={form.telephone} onChange={handle} />
            </div>
            <div className="form-group">
              <label>Ville</label>
              <input name="ville" placeholder="Alger" value={form.ville} onChange={handle} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            <UserPlus size={16} />
            {loading ? 'Création...' : "S'inscrire"}
          </button>
        </form>

        <hr className="divider" />
        <p style={{ textAlign:'center', fontSize:14, color:'var(--text-muted)' }}>
          Déjà un compte ?{' '}
          <Link to="/login" style={{ color:'var(--violet-light)', fontWeight:600 }}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
