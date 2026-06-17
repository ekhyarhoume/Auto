import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import { Save, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilPage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    nom: user?.nom || '', prenom: user?.prenom || '',
    telephone: user?.telephone || '', adresse: user?.adresse || '',
    ville: user?.ville || '', password: '',
  });
  const [saving, setSaving] = useState(false);
  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      const r = await authAPI.profile(payload);
      updateUser(r.data.user);
      toast.success('Profil mis à jour');
      setForm(p => ({ ...p, password: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth:560 }}>
      <h1 style={{ fontSize:22, fontWeight:700, marginBottom:8 }}>Mon profil</h1>
      <p style={{ color:'var(--text-muted)', fontSize:14, marginBottom:28 }}>Gérez vos informations personnelles</p>

      <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:32 }}>
        <div style={{ width:64, height:64, background:'linear-gradient(135deg,var(--violet),var(--violet-light))', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:700, color:'#fff' }}>
          {user?.prenom?.[0]}{user?.nom?.[0]}
        </div>
        <div>
          <h2 style={{ fontSize:18, fontWeight:600 }}>{user?.prenom} {user?.nom}</h2>
          <p style={{ color:'var(--text-muted)', fontSize:14 }}>{user?.email}</p>
          <span className={`badge ${user?.role === 'admin' ? 'badge-violet' : 'badge-blue'}`} style={{ marginTop:4 }}>{user?.role}</span>
        </div>
      </div>

      <div className="card">
        <form onSubmit={submit}>
          <div className="form-row">
            <div className="form-group"><label>Prénom</label><input name="prenom" value={form.prenom} onChange={handle} /></div>
            <div className="form-group"><label>Nom</label><input name="nom" value={form.nom} onChange={handle} /></div>
          </div>
          <div className="form-group"><label>Email</label><input value={user?.email} disabled style={{ opacity:0.6 }} /></div>
          <div className="form-row">
            <div className="form-group"><label>Téléphone</label><input name="telephone" value={form.telephone} onChange={handle} /></div>
            <div className="form-group"><label>Ville</label><input name="ville" value={form.ville} onChange={handle} /></div>
          </div>
          <div className="form-group"><label>Adresse</label><input name="adresse" value={form.adresse} onChange={handle} /></div>
          <hr className="divider" />
          <div className="form-group">
            <label>Nouveau mot de passe <span style={{ color:'var(--text-muted)', fontWeight:400 }}>(laisser vide pour ne pas changer)</span></label>
            <input type="password" name="password" value={form.password} onChange={handle} placeholder="••••••••" minLength={6} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}><Save size={15}/>{saving ? 'Enregistrement...' : 'Sauvegarder'}</button>
        </form>
      </div>
    </div>
  );
}
