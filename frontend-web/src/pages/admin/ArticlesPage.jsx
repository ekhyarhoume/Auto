import { useState, useEffect, useCallback } from 'react';
import { articleAPI, fournisseurAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Trash2, X, AlertCircle } from 'lucide-react';

const CATEGORIES = ['Freinage','Direction','Suspension','Filtration','Batteries','Electricité','Éclairage','Amortisseurs','Carrosserie','Moteur','Échappement'];

const emptyForm = { reference:'', nom:'', description:'', categorie:'', fournisseur:'', prix_achat:'', prix_vente:'', stock:'', stock_min:2, actif:true };

export default function ArticlesPage() {
  const [articles, setArticles] = useState([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [pages, setPages]       = useState(1);
  const [search, setSearch]     = useState('');
  const [categorie, setCategorie] = useState('');
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(emptyForm);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [saving, setSaving]     = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await articleAPI.list({ search, categorie, page, limit: 15 });
      setArticles(res.data.articles);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch { toast.error('Erreur chargement articles'); }
    finally { setLoading(false); }
  }, [search, categorie, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    fournisseurAPI.list().then(r => setFournisseurs(r.data)).catch(() => {});
  }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit   = (a) => { setEditing(a); setForm({ ...a, fournisseur: a.fournisseur?._id || a.fournisseur || '' }); setModal(true); };
  const closeModal = () => { setModal(false); setEditing(null); setForm(emptyForm); };

  const handle = e => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, prix_achat: +form.prix_achat, prix_vente: +form.prix_vente, stock: +form.stock, stock_min: +form.stock_min };
      if (editing) {
        await articleAPI.update(editing._id, payload);
        toast.success('Article modifié');
      } else {
        await articleAPI.create(payload);
        toast.success('Article créé');
      }
      closeModal(); load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setSaving(false); }
  };

  const deleteArticle = async (a) => {
    if (!confirm(`Désactiver "${a.nom}" ?`)) return;
    try { await articleAPI.delete(a._id); toast.success('Article désactivé'); load(); }
    catch { toast.error('Erreur'); }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700 }}>Articles</h1>
          <p style={{ color:'var(--text-muted)', fontSize:14, marginTop:2 }}>{total} pièces en catalogue</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Nouvel article</button>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:12, marginBottom:20 }}>
        <div className="search-bar" style={{ flex:1 }}>
          <Search size={16} color="var(--text-muted)" />
          <input placeholder="Rechercher par nom ou référence..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select value={categorie} onChange={e => { setCategorie(e.target.value); setPage(1); }} style={{ width:200 }}>
          <option value="">Toutes catégories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card" style={{ padding:0 }}>
        {loading
          ? <div className="spinner" />
          : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>RÉFÉRENCE</th>
                    <th>DÉSIGNATION</th>
                    <th>CATÉGORIE</th>
                    <th>STOCK</th>
                    <th>PRIX ACHAT</th>
                    <th>PRIX VENTE</th>
                    <th>STATUT</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {articles.length === 0
                    ? <tr><td colSpan={8} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>Aucun article trouvé</td></tr>
                    : articles.map(a => (
                      <tr key={a._id}>
                        <td><strong style={{ fontFamily:'monospace', fontSize:12 }}>{a.reference}</strong></td>
                        <td><strong>{a.nom}</strong><br/><span style={{ fontSize:11, color:'var(--text-muted)' }}>{a.fournisseur?.nom || a.fournisseurNom}</span></td>
                        <td><span className="badge badge-violet">{a.categorie}</span></td>
                        <td>
                          <span style={{ fontWeight:600, color: a.stock <= a.stock_min ? 'var(--danger)' : 'var(--success)' }}>
                            {a.stock}
                          </span>
                          {a.stock <= a.stock_min && <AlertCircle size={13} color="var(--danger)" style={{ marginLeft:4, verticalAlign:'middle' }} />}
                        </td>
                        <td>{a.prix_achat?.toFixed(2)} DA</td>
                        <td><strong style={{ color:'var(--violet-light)' }}>{a.prix_vente?.toFixed(2)} DA</strong></td>
                        <td><span className={`badge ${a.actif ? 'badge-green' : 'badge-gray'}`}>{a.actif ? 'Actif' : 'Inactif'}</span></td>
                        <td>
                          <div style={{ display:'flex', gap:6 }}>
                            <button className="btn-icon" title="Modifier" onClick={() => openEdit(a)}><Edit2 size={14} /></button>
                            <button className="btn-icon" title="Désactiver" onClick={() => deleteArticle(a)} style={{ color:'var(--danger)', borderColor:'rgba(240,91,91,0.3)' }}><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          )
        }
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="pagination">
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}>‹</button>
          {Array.from({ length: Math.min(7, pages) }, (_, i) => {
            const p = page <= 4 ? i+1 : page - 3 + i;
            if (p < 1 || p > pages) return null;
            return <button key={p} className={page===p ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>;
          })}
          <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page===pages}>›</button>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editing ? 'Modifier article' : 'Nouvel article'}</h2>
              <button className="btn-icon" onClick={closeModal}><X size={18} /></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Référence *</label>
                  <input name="reference" value={form.reference} onChange={handle} required />
                </div>
                <div className="form-group">
                  <label>Catégorie *</label>
                  <select name="categorie" value={form.categorie} onChange={handle} required>
                    <option value="">Sélectionner</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Désignation *</label>
                <input name="nom" value={form.nom} onChange={handle} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" value={form.description} onChange={handle} rows={2} style={{ resize:'vertical' }} />
              </div>
              <div className="form-group">
                <label>Fournisseur</label>
                <select name="fournisseur" value={form.fournisseur} onChange={handle}>
                  <option value="">Sans fournisseur</option>
                  {fournisseurs.map(f => <option key={f._id} value={f._id}>{f.nom}</option>)}
                </select>
              </div>
              <div className="form-row-3">
                <div className="form-group">
                  <label>Prix achat (DA) *</label>
                  <input type="number" step="0.01" name="prix_achat" value={form.prix_achat} onChange={handle} required min={0} />
                </div>
                <div className="form-group">
                  <label>Prix vente (DA) *</label>
                  <input type="number" step="0.01" name="prix_vente" value={form.prix_vente} onChange={handle} required min={0} />
                </div>
                <div className="form-group">
                  <label>Stock *</label>
                  <input type="number" name="stock" value={form.stock} onChange={handle} required min={0} />
                </div>
              </div>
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
