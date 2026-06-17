import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { articleAPI } from '../../services/api';
import { Search, ShoppingCart, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const EMOJI = { Freinage:'🛞', Direction:'🔧', Suspension:'🚗', Filtration:'🌀', Batteries:'🔋', Electricité:'⚡', Éclairage:'💡', Amortisseurs:'〰️', Carrosserie:'🚙', Moteur:'⚙️', Échappement:'💨' };

export default function CataloguePage() {
  const [articles, setArticles] = useState([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [pages, setPages]       = useState(1);
  const [search, setSearch]     = useState('');
  const [categorie, setCategorie] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]   = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await articleAPI.list({ search, categorie, page, limit: 12 });
      setArticles(r.data.articles); setTotal(r.data.total); setPages(r.data.pages);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [search, categorie, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { articleAPI.categories().then(r => setCategories(r.data)).catch(()=>{}); }, []);

  const addToCart = (article) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx = cart.findIndex(i => i.article === article._id);
    if (idx > -1) {
      cart[idx].quantite += 1;
    } else {
      cart.push({ article: article._id, nom: article.nom, reference: article.reference, prix: article.prix_vente, quantite: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    toast.success(`${article.nom.slice(0,30)}... ajouté au panier`);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  return (
    <div>
      {/* Hero */}
      <div style={{ textAlign:'center', padding:'40px 0 32px', background:'radial-gradient(ellipse at 50% 0%, rgba(107,92,231,0.12) 0%, transparent 60%)' }}>
        <h1 style={{ fontSize:32, fontWeight:700, marginBottom:8 }}>
          Catalogue <span style={{ color:'var(--violet-light)' }}>AutoParts</span>
        </h1>
        <p style={{ color:'var(--text-muted)', fontSize:16 }}>{total} pièces automobiles disponibles</p>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:12, marginBottom:28, flexWrap:'wrap' }}>
        <div className="search-bar" style={{ flex:1, minWidth:280 }}>
          <Search size={16} color="var(--text-muted)" />
          <input placeholder="Référence, désignation..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} />
        </div>
        <select value={categorie} onChange={e=>{setCategorie(e.target.value);setPage(1);}} style={{ width:200 }}>
          <option value="">Toutes catégories</option>
          {categories.map(c => <option key={c} value={c}>{EMOJI[c]||'🔩'} {c}</option>)}
        </select>
        {categorie && <button className="btn btn-outline btn-sm" onClick={()=>setCategorie('')}><Filter size={14}/> Effacer</button>}
      </div>

      {/* Grid */}
      {loading
        ? <div className="spinner" />
        : articles.length === 0
          ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>Aucun article trouvé</h3>
              <p>Essayez d'autres mots-clés</p>
            </div>
          )
          : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))', gap:16 }}>
              {articles.map(a => (
                <div className="product-card" key={a._id}>
                  <div className="product-card-img">
                    <span style={{ fontSize:40 }}>{EMOJI[a.categorie]||'🔩'}</span>
                  </div>
                  <div className="product-card-body">
                    <div className="product-card-ref">{a.reference}</div>
                    <div className="product-card-name">{a.nom}</div>
                    <span className="badge badge-violet" style={{ marginBottom:10, fontSize:10 }}>{a.categorie}</span>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
                      <div>
                        <div className="product-card-price">{a.prix_vente?.toFixed(2)} <span style={{ fontSize:12, color:'var(--text-muted)' }}>DA</span></div>
                        <div className="product-card-stock">{a.stock > 0 ? `✅ ${a.stock} en stock` : '❌ Rupture'}</div>
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                        <Link to={`/catalogue/${a._id}`} className="btn btn-outline btn-sm">Détail</Link>
                        <button className="btn btn-primary btn-sm" onClick={() => addToCart(a)} disabled={a.stock === 0}>
                          <ShoppingCart size={13}/> Panier
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
      }

      {/* Pagination */}
      {pages > 1 && (
        <div className="pagination" style={{ marginTop:32 }}>
          <button onClick={() => setPage(p=>Math.max(1,p-1))} disabled={page===1}>‹</button>
          {Array.from({length:Math.min(7,pages)},(_,i)=>i+1).map(p=><button key={p} className={page===p?'active':''} onClick={()=>setPage(p)}>{p}</button>)}
          <button onClick={() => setPage(p=>Math.min(pages,p+1))} disabled={page===pages}>›</button>
        </div>
      )}
    </div>
  );
}
