// ArticleDetail.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { articleAPI } from '../../services/api';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const EMOJI = { Freinage:'🛞', Direction:'🔧', Suspension:'🚗', Filtration:'🌀', Batteries:'🔋', Electricité:'⚡', Éclairage:'💡', Amortisseurs:'〰️', Carrosserie:'🚙', Moteur:'⚙️', Échappement:'💨' };

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    articleAPI.get(id)
      .then(r => setArticle(r.data))
      .catch(() => toast.error('Article introuvable'))
      .finally(() => setLoading(false));
  }, [id]);

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx = cart.findIndex(i => i.article === article._id);
    if (idx > -1) cart[idx].quantite += qty;
    else cart.push({ article: article._id, nom: article.nom, reference: article.reference, prix: article.prix_vente, quantite: qty });
    localStorage.setItem('cart', JSON.stringify(cart));
    toast.success('Ajouté au panier !');
    window.dispatchEvent(new Event('cartUpdated'));
  };

  if (loading) return <div className="spinner" />;
  if (!article) return <div className="empty-state"><h3>Article introuvable</h3></div>;

  return (
    <div>
      <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)} style={{ marginBottom:24 }}><ArrowLeft size={15}/> Retour</button>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:32 }}>
        <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--radius-xl)', display:'flex', alignItems:'center', justifyContent:'center', minHeight:300, fontSize:80 }}>
          {EMOJI[article.categorie]||'🔩'}
        </div>
        <div>
          <span className="badge badge-violet" style={{ marginBottom:12 }}>{article.categorie}</span>
          <p style={{ fontSize:12, color:'var(--text-muted)', marginBottom:4 }}>Réf: {article.reference}</p>
          <h1 style={{ fontSize:22, fontWeight:700, marginBottom:12, lineHeight:1.3 }}>{article.nom}</h1>
          {article.description && <p style={{ color:'var(--text-secondary)', fontSize:14, marginBottom:20 }}>{article.description}</p>}

          <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', padding:20, marginBottom:20 }}>
            <div style={{ fontSize:32, fontWeight:700, color:'var(--violet-light)', marginBottom:4 }}>{article.prix_vente?.toFixed(2)} DA <span style={{ fontSize:14, color:'var(--text-muted)' }}>TTC</span></div>
            <div style={{ fontSize:13, color: article.stock>0 ? 'var(--success)' : 'var(--danger)' }}>{article.stock>0 ? `✅ ${article.stock} unité(s) disponible(s)` : '❌ Rupture de stock'}</div>
          </div>

          <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:20 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, background:'var(--bg-input)', borderRadius:'var(--radius-sm)', padding:'4px 12px' }}>
              <button style={{ background:'none',border:'none',color:'var(--text-primary)',fontSize:18,cursor:'pointer' }} onClick={() => setQty(q=>Math.max(1,q-1))}>−</button>
              <span style={{ minWidth:30, textAlign:'center', fontWeight:600 }}>{qty}</span>
              <button style={{ background:'none',border:'none',color:'var(--text-primary)',fontSize:18,cursor:'pointer' }} onClick={() => setQty(q=>Math.min(article.stock,q+1))}>+</button>
            </div>
            <button className="btn btn-primary" style={{ flex:1 }} onClick={addToCart} disabled={article.stock===0}>
              <ShoppingCart size={16}/> Ajouter au panier
            </button>
          </div>

          {article.fournisseur && (
            <div style={{ fontSize:13, color:'var(--text-muted)' }}>Fournisseur : <strong style={{ color:'var(--text-secondary)' }}>{article.fournisseur.nom || article.fournisseurNom}</strong></div>
          )}
        </div>
      </div>
    </div>
  );
}
