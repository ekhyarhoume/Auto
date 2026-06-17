import { useState, useEffect, useCallback } from 'react';
import { venteAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Eye, X } from 'lucide-react';

const STATUTS = ['', 'en_attente', 'confirmee', 'livree', 'annulee'];
const TYPES   = ['', 'sur_place', 'en_ligne'];

const statutBadge = { en_attente:'badge-orange', confirmee:'badge-violet', livree:'badge-green', annulee:'badge-red' };
const statutLabel = { en_attente:'En attente', confirmee:'Confirmée', livree:'Livrée', annulee:'Annulée' };

export default function VentesPage() {
  const [ventes, setVentes] = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [pages, setPages]   = useState(1);
  const [filters, setFilters] = useState({ type:'', statut:'', dateDebut:'', dateFin:'' });
  const [loading, setLoading] = useState(true);
  const [detail, setDetail]   = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await venteAPI.list({ ...filters, page, limit:15 });
      setVentes(r.data.ventes); setTotal(r.data.total); setPages(r.data.pages);
    } catch { toast.error('Erreur'); }
    finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);

  const changeStatut = async (id, s) => {
    try {
      await venteAPI.updateStatut(id, s);
      toast.success('Statut mis à jour');
      load();
      if (detail?._id === id) setDetail(d => ({ ...d, statut: s }));
    } catch { toast.error('Erreur'); }
  };

  const totalRecette = ventes.reduce((s, v) => s + (v.total_ttc || 0), 0);

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700 }}>Ventes</h1>
          <p style={{ color:'var(--text-muted)', fontSize:14 }}>{total} ventes · Recette affichée : {totalRecette.toFixed(2)} DA</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:20 }}>
        <select value={filters.type} onChange={e => setFilters(p=>({...p, type:e.target.value}))} style={{ width:160 }}>
          <option value="">Tous types</option>
          <option value="sur_place">Sur place</option>
          <option value="en_ligne">En ligne</option>
        </select>
        <select value={filters.statut} onChange={e => setFilters(p=>({...p, statut:e.target.value}))} style={{ width:160 }}>
          <option value="">Tous statuts</option>
          {['en_attente','confirmee','livree','annulee'].map(s => <option key={s} value={s}>{statutLabel[s]}</option>)}
        </select>
        <input type="date" value={filters.dateDebut} onChange={e => setFilters(p=>({...p,dateDebut:e.target.value}))} style={{ width:160 }} />
        <input type="date" value={filters.dateFin}   onChange={e => setFilters(p=>({...p,dateFin:e.target.value}))}   style={{ width:160 }} />
        <button className="btn btn-outline btn-sm" onClick={() => { setFilters({type:'',statut:'',dateDebut:'',dateFin:''}); setPage(1); }}>Réinitialiser</button>
      </div>

      <div className="card" style={{ padding:0 }}>
        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>N°</th><th>CLIENT</th><th>TYPE</th><th>ARTICLES</th>
                <th>TOTAL TTC</th><th>PAIEMENT</th><th>STATUT</th><th>DATE</th><th>ACTIONS</th>
              </tr></thead>
              <tbody>
                {ventes.length === 0
                  ? <tr><td colSpan={9} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>Aucune vente</td></tr>
                  : ventes.map(v => (
                    <tr key={v._id}>
                      <td><strong style={{ fontFamily:'monospace' }}>{v.numero}</strong></td>
                      <td>{v.clientNom || v.client?.nom}</td>
                      <td><span className={`badge ${v.type==='en_ligne' ? 'badge-blue' : 'badge-gray'}`}>{v.type==='en_ligne' ? 'En ligne' : 'Sur place'}</span></td>
                      <td>{v.lignes?.length} article(s)</td>
                      <td><strong style={{ color:'var(--violet-light)' }}>{v.total_ttc?.toFixed(2)} DA</strong></td>
                      <td style={{ fontSize:12 }}>{v.paiement === 'a_la_livraison' ? 'À la livraison' : v.paiement}</td>
                      <td>
                        <select
                          className={`badge ${statutBadge[v.statut]}`}
                          value={v.statut}
                          onChange={e => changeStatut(v._id, e.target.value)}
                          style={{ border:'none', background:'transparent', cursor:'pointer', fontSize:11, fontWeight:600 }}
                        >
                          {['en_attente','confirmee','livree','annulee'].map(s => <option key={s} value={s}>{statutLabel[s]}</option>)}
                        </select>
                      </td>
                      <td style={{ fontSize:12, color:'var(--text-muted)' }}>{new Date(v.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td><button className="btn-icon" onClick={() => setDetail(v)}><Eye size={14} /></button></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="pagination">
          <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}>‹</button>
          {Array.from({length: Math.min(7,pages)},(_,i)=>i+1).map(p => <button key={p} className={page===p?'active':''} onClick={()=>setPage(p)}>{p}</button>)}
          <button onClick={() => setPage(p => Math.min(pages,p+1))} disabled={page===pages}>›</button>
        </div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setDetail(null)}>
          <div className="modal" style={{ maxWidth:640 }}>
            <div className="modal-header">
              <h2>Vente {detail.numero}</h2>
              <button className="btn-icon" onClick={() => setDetail(null)}><X size={18} /></button>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
              <div><span style={{ color:'var(--text-muted)', fontSize:12 }}>Client</span><p style={{ fontWeight:500 }}>{detail.clientNom}</p></div>
              <div><span style={{ color:'var(--text-muted)', fontSize:12 }}>Type</span><p>{detail.type === 'en_ligne' ? 'En ligne' : 'Sur place'}</p></div>
              <div><span style={{ color:'var(--text-muted)', fontSize:12 }}>Paiement</span><p>{detail.paiement === 'a_la_livraison' ? 'À la livraison' : detail.paiement}</p></div>
              <div><span style={{ color:'var(--text-muted)', fontSize:12 }}>Date</span><p>{new Date(detail.createdAt).toLocaleString('fr-FR')}</p></div>
              {detail.adresse_livraison && <div style={{ gridColumn:'span 2' }}><span style={{ color:'var(--text-muted)', fontSize:12 }}>Adresse livraison</span><p>{detail.adresse_livraison}</p></div>}
            </div>
            <hr className="divider" />
            <table style={{ width:'100%', fontSize:13 }}>
              <thead><tr>
                <th style={{ padding:'8px 0', color:'var(--text-muted)', fontWeight:500, textAlign:'left' }}>Article</th>
                <th style={{ padding:'8px 0', color:'var(--text-muted)', fontWeight:500, textAlign:'center' }}>Qté</th>
                <th style={{ padding:'8px 0', color:'var(--text-muted)', fontWeight:500, textAlign:'right' }}>Total</th>
              </tr></thead>
              <tbody>
                {detail.lignes?.map((l,i) => (
                  <tr key={i}>
                    <td style={{ padding:'8px 0' }}><strong>{l.nom}</strong><br/><span style={{ fontSize:11, color:'var(--text-muted)' }}>{l.reference} · {l.prix_unitaire?.toFixed(2)} DA/u</span></td>
                    <td style={{ textAlign:'center', padding:'8px 0' }}>{l.quantite}</td>
                    <td style={{ textAlign:'right', padding:'8px 0', fontWeight:600, color:'var(--violet-light)' }}>{l.total?.toFixed(2)} DA</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <hr className="divider" />
            <div style={{ display:'flex', justifyContent:'flex-end', gap:32 }}>
              <span style={{ color:'var(--text-muted)' }}>Total HT</span><strong>{detail.total_ht?.toFixed(2)} DA</strong>
              <span style={{ color:'var(--text-muted)' }}>TVA 19%</span><strong>{((detail.total_ttc||0)-(detail.total_ht||0)).toFixed(2)} DA</strong>
              <span style={{ color:'var(--text-muted)' }}>Total TTC</span><strong style={{ color:'var(--violet-light)', fontSize:18 }}>{detail.total_ttc?.toFixed(2)} DA</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
