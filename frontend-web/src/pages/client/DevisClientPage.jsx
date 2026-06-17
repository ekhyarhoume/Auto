import { useState, useEffect } from 'react';
import { devisAPI } from '../../services/api';
import { Plus, X, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const statutBadge = { en_attente:'badge-orange', valide:'badge-green', refuse:'badge-red', converti:'badge-violet' };
const statutLabel = { en_attente:'En attente', valide:'Validé', refuse:'Refusé', converti:'Converti' };

export default function DevisClientPage() {
  const [devis, setDevis]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [description, setDesc]  = useState('');
  const [lignes, setLignes]     = useState([{ reference:'', nom:'', quantite:1 }]);
  const [saving, setSaving]     = useState(false);

  const load = () => {
    setLoading(true);
    devisAPI.list()
      .then(r => setDevis(r.data))
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const addLigne    = () => setLignes(l => [...l, { reference:'', nom:'', quantite:1 }]);
  const removeLigne = (i) => setLignes(l => l.filter((_,j)=>j!==i));
  const updateLigne = (i, field, val) => setLignes(l => l.map((x,j)=>j===i?{...x,[field]:val}:x));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await devisAPI.create({ description, lignes });
      toast.success('Demande de devis envoyée !');
      setModal(false); setDesc(''); setLignes([{ reference:'', nom:'', quantite:1 }]);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setSaving(false); }
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700 }}>Mes demandes de devis</h1>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={16}/> Nouveau devis</button>
      </div>

      {loading
        ? <div className="spinner" />
        : devis.length === 0
          ? <div className="empty-state"><div className="empty-icon">📄</div><h3>Aucun devis</h3><p>Envoyez une demande pour obtenir un devis personnalisé.</p></div>
          : (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {devis.map(d => (
                <div className="card" key={d._id}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                    <strong style={{ fontFamily:'monospace' }}>{d.numero}</strong>
                    <span className={`badge ${statutBadge[d.statut]}`}>{statutLabel[d.statut]}</span>
                  </div>
                  {d.description && <p style={{ fontSize:13, color:'var(--text-secondary)', marginBottom:8 }}>{d.description}</p>}
                  {d.note_admin && (
                    <div style={{ background:'var(--bg-card2)', borderRadius:'var(--radius-sm)', padding:'10px 14px', fontSize:13, marginBottom:8 }}>
                      <span style={{ color:'var(--text-muted)', fontSize:11 }}>Réponse de l'équipe :</span>
                      <p style={{ color:'var(--text-primary)', marginTop:4 }}>{d.note_admin}</p>
                    </div>
                  )}
                  <div style={{ fontSize:12, color:'var(--text-muted)' }}>{new Date(d.createdAt).toLocaleDateString('fr-FR')}</div>
                </div>
              ))}
            </div>
          )
      }

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>Nouvelle demande de devis</h2>
              <button className="btn-icon" onClick={() => setModal(false)}><X size={18}/></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Description de votre besoin</label>
                <textarea value={description} onChange={e=>setDesc(e.target.value)} rows={3} placeholder="Décrivez votre véhicule, la pièce recherchée..." style={{ resize:'vertical' }} />
              </div>

              <div style={{ marginBottom:16 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                  <label style={{ fontSize:13, fontWeight:500, color:'var(--text-secondary)' }}>Articles (optionnel)</label>
                  <button type="button" className="btn btn-outline btn-sm" onClick={addLigne}><Plus size={13}/> Ligne</button>
                </div>
                {lignes.map((l,i) => (
                  <div key={i} style={{ display:'grid', gridTemplateColumns:'120px 1fr 70px 32px', gap:8, marginBottom:8 }}>
                    <input value={l.reference} onChange={e=>updateLigne(i,'reference',e.target.value)} placeholder="Référence" />
                    <input value={l.nom}       onChange={e=>updateLigne(i,'nom',e.target.value)}       placeholder="Désignation" />
                    <input type="number" min={1} value={l.quantite} onChange={e=>updateLigne(i,'quantite',e.target.value)} />
                    <button type="button" className="btn-icon" onClick={()=>removeLigne(i)} disabled={lignes.length===1} style={{ color:'var(--danger)' }}><Trash2 size={13}/></button>
                  </div>
                ))}
              </div>

              <div style={{ display:'flex', gap:12, justifyContent:'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Envoi...' : 'Envoyer la demande'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
