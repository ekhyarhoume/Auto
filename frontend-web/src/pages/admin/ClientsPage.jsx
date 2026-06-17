// ClientsPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { clientAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Search, UserX, UserCheck } from 'lucide-react';

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [pages, setPages]     = useState(1);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await clientAPI.list({ search, page, limit:15 });
      setClients(r.data.clients); setTotal(r.data.total); setPages(r.data.pages);
    } catch { toast.error('Erreur'); }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { load(); }, [load]);

  const toggleActif = async (c) => {
    try {
      await clientAPI.update(c._id, { actif: !c.actif });
      toast.success(c.actif ? 'Client désactivé' : 'Client réactivé');
      load();
    } catch { toast.error('Erreur'); }
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700 }}>Clients</h1>
          <p style={{ color:'var(--text-muted)', fontSize:14 }}>{total} clients inscrits</p>
        </div>
      </div>
      <div className="search-bar" style={{ marginBottom:20 }}>
        <Search size={16} color="var(--text-muted)" />
        <input placeholder="Rechercher par nom, prénom ou email..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} />
      </div>
      <div className="card" style={{ padding:0 }}>
        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>NOM</th><th>EMAIL</th><th>TÉLÉPHONE</th><th>VILLE</th><th>INSCRIPTION</th><th>STATUT</th><th>ACTION</th></tr></thead>
              <tbody>
                {clients.length === 0
                  ? <tr><td colSpan={7} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>Aucun client</td></tr>
                  : clients.map(c => (
                    <tr key={c._id}>
                      <td><strong>{c.prenom} {c.nom}</strong></td>
                      <td style={{ fontSize:13 }}>{c.email}</td>
                      <td style={{ fontSize:13 }}>{c.telephone || '—'}</td>
                      <td style={{ fontSize:13 }}>{c.ville || '—'}</td>
                      <td style={{ fontSize:12, color:'var(--text-muted)' }}>{new Date(c.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td><span className={`badge ${c.actif ? 'badge-green' : 'badge-red'}`}>{c.actif ? 'Actif' : 'Inactif'}</span></td>
                      <td>
                        <button className="btn-icon" title={c.actif ? 'Désactiver' : 'Réactiver'} onClick={() => toggleActif(c)}>
                          {c.actif ? <UserX size={14} color="var(--danger)" /> : <UserCheck size={14} color="var(--success)" />}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {pages > 1 && (
        <div className="pagination">
          <button onClick={() => setPage(p=>Math.max(1,p-1))} disabled={page===1}>‹</button>
          {Array.from({length:Math.min(7,pages)},(_,i)=>i+1).map(p=><button key={p} className={page===p?'active':''} onClick={()=>setPage(p)}>{p}</button>)}
          <button onClick={() => setPage(p=>Math.min(pages,p+1))} disabled={page===pages}>›</button>
        </div>
      )}
    </div>
  );
}
