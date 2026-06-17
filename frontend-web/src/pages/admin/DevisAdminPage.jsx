import { useState, useEffect, useCallback } from 'react';
import { devisAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Eye, X, CheckCircle, XCircle } from 'lucide-react';

const statutBadge = { en_attente:'badge-orange', valide:'badge-green', refuse:'badge-red', converti:'badge-violet' };
const statutLabel = { en_attente:'En attente', valide:'Validé', refuse:'Refusé', converti:'Converti' };

export default function DevisAdminPage() {
  const [devis, setDevis]   = useState([]);
  const [loading, setL]     = useState(true);
  const [statut, setStatut] = useState('');
  const [detail, setDetail] = useState(null);
  const [note, setNote]     = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setL(true);
    try { const r = await devisAPI.list({ statut }); setDevis(r.data); }
    catch { toast.error('Erreur'); }
    finally { setL(false); }
  }, [statut]);

  useEffect(() => { load(); }, [load]);

  const traiter = async (id, s) => {
    setSaving(true);
    try {
      await devisAPI.traiter(id, { statut: s, note_admin: note });
      toast.success(s === 'valide' ? 'Devis validé' : 'Devis refusé');
      setDetail(null); setNote(''); load();
    } catch { toast.error('Erreur'); }
    finally { setSaving(false); }
  };

  const pending = devis.filter(d => d.statut === 'en_attente').length;

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700 }}>Devis</h1>
          <p style={{ color:'var(--text-muted)', fontSize:14 }}>{devis.length} devis · {pending} en attente</p>
        </div>
        <select value={statut} onChange={e=>setStatut(e.target.value)} style={{ width:180 }}>
          <option value="">Tous statuts</option>
          {['en_attente','valide','refuse','converti'].map(s=><option key={s} value={s}>{statutLabel[s]}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding:0 }}>
        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>N°</th><th>CLIENT</th><th>DESCRIPTION</th><th>ARTICLES</th><th>STATUT</th><th>DATE</th><th>ACTIONS</th></tr></thead>
              <tbody>
                {devis.length === 0
                  ? <tr><td colSpan={7} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>Aucun devis</td></tr>
                  : devis.map(d => (
                    <tr key={d._id}>
                      <td><strong style={{ fontFamily:'monospace' }}>{d.numero}</strong></td>
                      <td><strong>{d.clientNom}</strong><br/><span style={{ fontSize:11, color:'var(--text-muted)' }}>{d.client?.email}</span></td>
                      <td style={{ maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:13, color:'var(--text-muted)' }}>{d.description || '—'}</td>
                      <td>{d.lignes?.length || 0} ligne(s)</td>
                      <td><span className={`badge ${statutBadge[d.statut]}`}>{statutLabel[d.statut]}</span></td>
                      <td style={{ fontSize:12, color:'var(--text-muted)' }}>{new Date(d.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button className="btn-icon" onClick={() => { setDetail(d); setNote(d.note_admin||''); }}><Eye size={14}/></button>
                          {d.statut === 'en_attente' && (
                            <>
                              <button className="btn-icon" style={{ color:'var(--success)', borderColor:'rgba(34,211,165,0.3)' }} onClick={() => { setDetail(d); setNote(''); }}>
                                <CheckCircle size={14}/>
                              </button>
                              <button className="btn-icon" style={{ color:'var(--danger)', borderColor:'rgba(240,91,91,0.3)' }} onClick={() => traiter(d._id, 'refuse')}>
                                <XCircle size={14}/>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detail && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setDetail(null)}>
          <div className="modal" style={{ maxWidth:600 }}>
            <div className="modal-header">
              <h2>Devis {detail.numero}</h2>
              <button className="btn-icon" onClick={() => setDetail(null)}><X size={18}/></button>
            </div>
            <div style={{ marginBottom:16 }}>
              <p><strong>{detail.clientNom}</strong> · {detail.client?.email}</p>
              {detail.description && <p style={{ marginTop:8, color:'var(--text-secondary)', fontSize:14 }}>{detail.description}</p>}
            </div>

            {detail.lignes?.length > 0 && (
              <table style={{ width:'100%', fontSize:13, marginBottom:16 }}>
                <thead><tr>
                  <th style={{ padding:'6px 0', color:'var(--text-muted)', textAlign:'left', fontWeight:500 }}>Référence / Désignation</th>
                  <th style={{ textAlign:'center', color:'var(--text-muted)', fontWeight:500 }}>Qté</th>
                </tr></thead>
                <tbody>
                  {detail.lignes.map((l,i) => (
                    <tr key={i}>
                      <td style={{ padding:'6px 0' }}>{l.nom || l.reference || '—'}</td>
                      <td style={{ textAlign:'center' }}>{l.quantite}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div className="form-group">
              <label>Note / Réponse à envoyer au client</label>
              <textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="Votre réponse au client..." style={{ resize:'vertical' }} />
            </div>

            {detail.statut === 'en_attente' && (
              <div style={{ display:'flex', gap:12, justifyContent:'flex-end' }}>
                <button className="btn btn-danger" onClick={() => traiter(detail._id, 'refuse')} disabled={saving}><XCircle size={15}/> Refuser</button>
                <button className="btn btn-success" onClick={() => traiter(detail._id, 'valide')} disabled={saving}><CheckCircle size={15}/> Valider</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
