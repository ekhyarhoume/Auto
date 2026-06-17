import { useState, useEffect, useCallback } from 'react';
import { achatAPI, fournisseurAPI, articleAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Eye, X, Trash2 } from 'lucide-react';

export default function AchatsPage() {
  const [achats, setAchats]       = useState([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(false);
  const [detail, setDetail]       = useState(null);
  const [fournisseurs, setF]      = useState([]);
  const [articles, setA]          = useState([]);
  const [form, setForm]           = useState({ fournisseur:'', note:'' });
  const [lignes, setLignes]       = useState([{ article:'', quantite:1, prix_unitaire:'' }]);
  const [saving, setSaving]       = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await achatAPI.list({ page, limit:15 });
      setAchats(r.data.achats); setTotal(r.data.total); setPages(r.data.pages);
    } catch { toast.error('Erreur'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    fournisseurAPI.list().then(r => setF(r.data)).catch(()=>{});
    articleAPI.list({ limit:200 }).then(r => setA(r.data.articles)).catch(()=>{});
  }, []);

  const addLigne   = () => setLignes(l => [...l, { article:'', quantite:1, prix_unitaire:'' }]);
  const removeLigne = i => setLignes(l => l.filter((_,j)=>j!==i));
  const updateLigne = (i, field, val) => setLignes(l => l.map((x,j)=> j===i ? {...x, [field]:val} : x));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.fournisseur) return toast.error('Sélectionner un fournisseur');
    if (lignes.some(l => !l.article || !l.prix_unitaire)) return toast.error('Remplir tous les champs des lignes');
    setSaving(true);
    try {
      const fNom = fournisseurs.find(f => f._id === form.fournisseur)?.nom || '';
      await achatAPI.create({
        fournisseur: form.fournisseur,
        fournisseurNom: fNom,
        lignes: lignes.map(l => ({ article: l.article, quantite: +l.quantite, prix_unitaire: +l.prix_unitaire })),
        note: form.note,
      });
      toast.success('Achat enregistré — stock mis à jour');
      setModal(false); setForm({ fournisseur:'', note:'' }); setLignes([{ article:'', quantite:1, prix_unitaire:'' }]);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setSaving(false); }
  };

  const totalAffiche = achats.reduce((s,a) => s+(a.total_ttc||0), 0);

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700 }}>Achats & Approvisionnement</h1>
          <p style={{ color:'var(--text-muted)', fontSize:14 }}>{total} achats · Dépenses : {totalAffiche.toFixed(2)} DA</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={16} /> Nouvel achat</button>
      </div>

      <div className="card" style={{ padding:0 }}>
        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>N°</th><th>FOURNISSEUR</th><th>ARTICLES</th><th>TOTAL TTC</th><th>STATUT</th><th>DATE</th><th>VOIR</th></tr></thead>
              <tbody>
                {achats.length === 0
                  ? <tr><td colSpan={7} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>Aucun achat</td></tr>
                  : achats.map(a => (
                    <tr key={a._id}>
                      <td><strong style={{ fontFamily:'monospace' }}>{a.numero}</strong></td>
                      <td><strong>{a.fournisseurNom || a.fournisseur?.nom}</strong></td>
                      <td>{a.lignes?.length} article(s)</td>
                      <td><strong style={{ color:'var(--violet-light)' }}>{a.total_ttc?.toFixed(2)} DA</strong></td>
                      <td><span className={`badge ${a.statut==='recu' ? 'badge-green' : 'badge-orange'}`}>{a.statut}</span></td>
                      <td style={{ fontSize:12, color:'var(--text-muted)' }}>{new Date(a.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td><button className="btn-icon" onClick={() => setDetail(a)}><Eye size={14}/></button></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Nouvel achat modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(false)}>
          <div className="modal" style={{ maxWidth:700 }}>
            <div className="modal-header">
              <h2>Nouvel achat</h2>
              <button className="btn-icon" onClick={() => setModal(false)}><X size={18}/></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Fournisseur *</label>
                  <select value={form.fournisseur} onChange={e => setForm(p=>({...p,fournisseur:e.target.value}))} required>
                    <option value="">Sélectionner</option>
                    {fournisseurs.map(f => <option key={f._id} value={f._id}>{f.nom}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Note</label>
                  <input value={form.note} onChange={e => setForm(p=>({...p,note:e.target.value}))} placeholder="Optionnel" />
                </div>
              </div>

              <div style={{ marginBottom:12 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                  <strong style={{ fontSize:14 }}>Lignes d'achat</strong>
                  <button type="button" className="btn btn-outline btn-sm" onClick={addLigne}><Plus size={13}/> Ajouter</button>
                </div>
                {lignes.map((l, i) => (
                  <div key={i} style={{ display:'grid', gridTemplateColumns:'1fr 80px 120px 36px', gap:8, marginBottom:8 }}>
                    <select value={l.article} onChange={e => updateLigne(i, 'article', e.target.value)} required>
                      <option value="">Article...</option>
                      {articles.map(a => <option key={a._id} value={a._id}>{a.reference} — {a.nom}</option>)}
                    </select>
                    <input type="number" min={1} value={l.quantite} onChange={e => updateLigne(i,'quantite',e.target.value)} placeholder="Qté" required />
                    <input type="number" step="0.01" min={0} value={l.prix_unitaire} onChange={e => updateLigne(i,'prix_unitaire',e.target.value)} placeholder="Prix HT" required />
                    <button type="button" className="btn-icon" onClick={() => removeLigne(i)} style={{ color:'var(--danger)' }} disabled={lignes.length===1}><Trash2 size={14}/></button>
                  </div>
                ))}
              </div>

              <div style={{ textAlign:'right', marginBottom:16, color:'var(--text-secondary)', fontSize:14 }}>
                Total HT estimé : <strong>{lignes.reduce((s,l)=>s+(+l.quantite||0)*(+l.prix_unitaire||0),0).toFixed(2)} DA</strong>
              </div>

              <div style={{ display:'flex', gap:12, justifyContent:'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail modal */}
      {detail && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setDetail(null)}>
          <div className="modal" style={{ maxWidth:600 }}>
            <div className="modal-header">
              <h2>Achat {detail.numero}</h2>
              <button className="btn-icon" onClick={() => setDetail(null)}><X size={18}/></button>
            </div>
            <p style={{ color:'var(--text-muted)', marginBottom:16 }}>Fournisseur : <strong style={{ color:'var(--text-primary)' }}>{detail.fournisseurNom}</strong></p>
            <table style={{ width:'100%', fontSize:13 }}>
              <thead><tr>
                <th style={{ padding:'8px 0', color:'var(--text-muted)', fontWeight:500, textAlign:'left' }}>Article</th>
                <th style={{ textAlign:'center', color:'var(--text-muted)', fontWeight:500 }}>Qté</th>
                <th style={{ textAlign:'right', color:'var(--text-muted)', fontWeight:500 }}>P.U</th>
                <th style={{ textAlign:'right', color:'var(--text-muted)', fontWeight:500 }}>Total</th>
              </tr></thead>
              <tbody>
                {detail.lignes?.map((l,i) => (
                  <tr key={i}>
                    <td style={{ padding:'8px 0' }}><strong>{l.nom}</strong><br/><span style={{ fontSize:11, color:'var(--text-muted)' }}>{l.reference}</span></td>
                    <td style={{ textAlign:'center' }}>{l.quantite}</td>
                    <td style={{ textAlign:'right' }}>{l.prix_unitaire?.toFixed(2)} DA</td>
                    <td style={{ textAlign:'right', fontWeight:600, color:'var(--violet-light)' }}>{l.total?.toFixed(2)} DA</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <hr className="divider" />
            <div style={{ textAlign:'right', fontSize:16, fontWeight:700, color:'var(--violet-light)' }}>Total TTC : {detail.total_ttc?.toFixed(2)} DA</div>
          </div>
        </div>
      )}
    </div>
  );
}
