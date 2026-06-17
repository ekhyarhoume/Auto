import { useState, useEffect, useCallback } from 'react';
import { venteAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Eye, X } from 'lucide-react';

const statutBadge = { en_attente:'badge-orange', confirmee:'badge-violet', livree:'badge-green', annulee:'badge-red' };
const statutLabel = { en_attente:'En attente', confirmee:'Confirmée', livree:'Livrée', annulee:'Annulée' };

export default function CommandesPage() {
  const [commandes, setCommandes] = useState([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);
  const [statut, setStatut]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [detail, setDetail]       = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await venteAPI.list({ type: 'en_ligne', statut, page, limit: 15 });
      setCommandes(r.data.ventes); setTotal(r.data.total); setPages(r.data.pages);
    } catch { toast.error('Erreur'); }
    finally { setLoading(false); }
  }, [statut, page]);

  useEffect(() => { load(); }, [load]);

  const changeStatut = async (id, s) => {
    try { await venteAPI.updateStatut(id, s); toast.success('Statut mis à jour'); load(); }
    catch { toast.error('Erreur'); }
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700 }}>Commandes en ligne</h1>
          <p style={{ color:'var(--text-muted)', fontSize:14 }}>{total} commandes — paiement à la livraison</p>
        </div>
        <select value={statut} onChange={e => { setStatut(e.target.value); setPage(1); }} style={{ width:180 }}>
          <option value="">Tous statuts</option>
          {['en_attente','confirmee','livree','annulee'].map(s => <option key={s} value={s}>{statutLabel[s]}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding:0 }}>
        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>N°</th><th>CLIENT</th><th>ADRESSE LIVRAISON</th><th>ARTICLES</th>
                <th>TOTAL TTC</th><th>STATUT</th><th>DATE</th><th>VOIR</th>
              </tr></thead>
              <tbody>
                {commandes.length === 0
                  ? <tr><td colSpan={8} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>Aucune commande</td></tr>
                  : commandes.map(c => (
                    <tr key={c._id}>
                      <td><strong style={{ fontFamily:'monospace' }}>{c.numero}</strong></td>
                      <td><strong>{c.clientNom}</strong></td>
                      <td style={{ maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:12 }}>{c.adresse_livraison || '—'}</td>
                      <td>{c.lignes?.length}</td>
                      <td><strong style={{ color:'var(--violet-light)' }}>{c.total_ttc?.toFixed(2)} DA</strong></td>
                      <td>
                        <select
                          className={`badge ${statutBadge[c.statut]}`}
                          value={c.statut}
                          onChange={e => changeStatut(c._id, e.target.value)}
                          style={{ border:'none', background:'transparent', cursor:'pointer', fontSize:11, fontWeight:600 }}
                        >
                          {['en_attente','confirmee','livree','annulee'].map(s => <option key={s} value={s}>{statutLabel[s]}</option>)}
                        </select>
                      </td>
                      <td style={{ fontSize:12, color:'var(--text-muted)' }}>{new Date(c.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td><button className="btn-icon" onClick={() => setDetail(c)}><Eye size={14} /></button></td>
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
          {Array.from({length:Math.min(7,pages)},(_,i)=>i+1).map(p=><button key={p} className={page===p?'active':''} onClick={()=>setPage(p)}>{p}</button>)}
          <button onClick={() => setPage(p => Math.min(pages,p+1))} disabled={page===pages}>›</button>
        </div>
      )}

      {detail && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setDetail(null)}>
          <div className="modal" style={{ maxWidth:600 }}>
            <div className="modal-header">
              <h2>Commande {detail.numero}</h2>
              <button className="btn-icon" onClick={() => setDetail(null)}><X size={18}/></button>
            </div>
            <div style={{ background:'var(--bg-card2)', borderRadius:'var(--radius-md)', padding:16, marginBottom:20 }}>
              <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:4 }}>Adresse de livraison</div>
              <div style={{ fontWeight:500 }}>{detail.adresse_livraison || 'Non précisée'}</div>
            </div>
            <table style={{ width:'100%', fontSize:13 }}>
              <thead><tr>
                <th style={{ padding:'8px 0', color:'var(--text-muted)', fontWeight:500, textAlign:'left' }}>Article</th>
                <th style={{ padding:'8px 0', color:'var(--text-muted)', fontWeight:500, textAlign:'center' }}>Qté</th>
                <th style={{ padding:'8px 0', color:'var(--text-muted)', fontWeight:500, textAlign:'right' }}>Sous-total</th>
              </tr></thead>
              <tbody>
                {detail.lignes?.map((l,i) => (
                  <tr key={i}>
                    <td style={{ padding:'8px 0' }}><strong>{l.nom}</strong><br/><span style={{ fontSize:11, color:'var(--text-muted)' }}>{l.reference}</span></td>
                    <td style={{ textAlign:'center' }}>{l.quantite}</td>
                    <td style={{ textAlign:'right', fontWeight:600, color:'var(--violet-light)' }}>{l.total?.toFixed(2)} DA</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <hr className="divider" />
            <div style={{ textAlign:'right', fontSize:16, fontWeight:700, color:'var(--violet-light)' }}>
              Total TTC : {detail.total_ttc?.toFixed(2)} DA
            </div>
            <div style={{ textAlign:'right', fontSize:12, color:'var(--text-muted)', marginTop:4 }}>Paiement à la livraison</div>
          </div>
        </div>
      )}
    </div>
  );
}
