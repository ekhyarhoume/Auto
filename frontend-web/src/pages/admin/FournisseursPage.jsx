import { useState, useEffect, useCallback } from 'react';
import { fournisseurAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const empty = { nom:'', contact:'', telephone:'', email:'', adresse:'', ville:'', code:'' };

export default function FournisseursPage() {
  const [fournisseurs, setF] = useState([]);
  const [loading, setL]     = useState(true);
  const [modal, setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]     = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setL(true);
    try { const r = await fournisseurAPI.list(); setF(r.data); }
    catch { toast.error('Erreur'); }
    finally { setL(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit   = (f) => { setEditing(f); setForm(f); setModal(true); };
  const closeModal = () => { setModal(false); setEditing(null); };
  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) { await fournisseurAPI.update(editing._id, form); toast.success('Fournisseur modifié'); }
      else         { await fournisseurAPI.create(form); toast.success('Fournisseur créé'); }
      closeModal(); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  const del = async (f) => {
    if (!confirm(`Supprimer "${f.nom}" ?`)) return;
    try { await fournisseurAPI.delete(f._id); toast.success('Supprimé'); load(); }
    catch { toast.error('Erreur'); }
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700 }}>Fournisseurs</h1>
          <p style={{ color:'var(--text-muted)', fontSize:14 }}>{fournisseurs.length} fournisseurs actifs</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16}/> Nouveau fournisseur</button>
      </div>

      <div className="grid-3">
        {loading
          ? <div className="spinner" />
          : fournisseurs.map(f => (
            <div className="card" key={f._id}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
                <div style={{ width:40,height:40,borderRadius:10,background:'var(--violet-glow)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,color:'var(--violet-light)',fontSize:14 }}>
                  {f.nom.slice(0,2).toUpperCase()}
                </div>
                <div style={{ display:'flex', gap:6 }}>
                  <button className="btn-icon" onClick={() => openEdit(f)}><Edit2 size={13}/></button>
                  <button className="btn-icon" onClick={() => del(f)} style={{ color:'var(--danger)' }}><Trash2 size={13}/></button>
                </div>
              </div>
              <h3 style={{ fontSize:15, fontWeight:600, marginBottom:4 }}>{f.nom}</h3>
              {f.code && <p style={{ fontSize:11, color:'var(--text-muted)', marginBottom:8 }}>Code : {f.code}</p>}
              <div style={{ fontSize:13, color:'var(--text-secondary)', display:'flex', flexDirection:'column', gap:3 }}>
                {f.telephone && <span>📞 {f.telephone}</span>}
                {f.email    && <span>✉ {f.email}</span>}
                {f.ville    && <span>📍 {f.ville}</span>}
              </div>
            </div>
          ))
        }
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editing ? 'Modifier fournisseur' : 'Nouveau fournisseur'}</h2>
              <button className="btn-icon" onClick={closeModal}><X size={18}/></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-row">
                <div className="form-group"><label>Nom *</label><input name="nom" value={form.nom} onChange={handle} required /></div>
                <div className="form-group"><label>Code</label><input name="code" value={form.code} onChange={handle} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Contact</label><input name="contact" value={form.contact} onChange={handle} /></div>
                <div className="form-group"><label>Téléphone</label><input name="telephone" value={form.telephone} onChange={handle} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Email</label><input type="email" name="email" value={form.email} onChange={handle} /></div>
                <div className="form-group"><label>Ville</label><input name="ville" value={form.ville} onChange={handle} /></div>
              </div>
              <div className="form-group"><label>Adresse</label><input name="adresse" value={form.adresse} onChange={handle} /></div>
              <div style={{ display:'flex', gap:12, justifyContent:'flex-end', marginTop:8 }}>
                <button type="button" className="btn btn-outline" onClick={closeModal}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
