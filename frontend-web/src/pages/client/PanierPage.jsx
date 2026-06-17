import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { commandeAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

function getCart() {
  try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; }
}

export default function PanierPage() {
  const [cart, setCart]     = useState(getCart());
  const [adresse, setAdresse] = useState('');
  const [note, setNote]     = useState('');
  const [loading, setLoading] = useState(false);
  const { user }  = useAuth();
  const navigate  = useNavigate();

  const refresh = () => setCart(getCart());

  const updateQty = (idx, val) => {
    const c = [...cart];
    c[idx].quantite = Math.max(1, +val);
    localStorage.setItem('cart', JSON.stringify(c));
    refresh();
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const remove = (idx) => {
    const c = cart.filter((_,i)=>i!==idx);
    localStorage.setItem('cart', JSON.stringify(c));
    refresh();
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success('Article retiré');
  };

  const total_ht  = cart.reduce((s,i)=>s+i.prix*i.quantite, 0);
  const total_ttc = total_ht * 1.19;

  const passer = async () => {
    if (!adresse.trim()) return toast.error("Entrez votre adresse de livraison");
    setLoading(true);
    try {
      await commandeAPI.create({
        lignes: cart.map(i => ({ article: i.article, quantite: i.quantite })),
        adresse_livraison: adresse,
        note,
      });
      localStorage.removeItem('cart');
      window.dispatchEvent(new Event('cartUpdated'));
      toast.success('Commande passée ! Paiement à la livraison.');
      navigate('/mes-commandes');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setLoading(false); }
  };

  if (cart.length === 0) return (
    <div className="empty-state" style={{ padding:'80px 20px' }}>
      <div className="empty-icon">🛒</div>
      <h3>Votre panier est vide</h3>
      <p style={{ marginBottom:24 }}>Découvrez notre catalogue de pièces auto</p>
      <Link to="/catalogue" className="btn btn-primary">Parcourir le catalogue</Link>
    </div>
  );

  return (
    <div>
      <h1 style={{ fontSize:22, fontWeight:700, marginBottom:24 }}>Votre panier ({cart.length} article{cart.length>1?'s':''})</h1>
      <div className="grid-2" style={{ alignItems:'start' }}>
        {/* Cart items */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {cart.map((item, idx) => (
            <div className="card" key={idx} style={{ display:'flex', alignItems:'center', gap:16 }}>
              <div style={{ width:50,height:50,background:'var(--bg-card2)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,flexShrink:0 }}>🔩</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:600, fontSize:14, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.nom}</div>
                <div style={{ fontSize:12, color:'var(--text-muted)' }}>{item.reference} · {item.prix?.toFixed(2)} DA/u</div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ display:'flex', alignItems:'center', gap:6, background:'var(--bg-input)', borderRadius:'var(--radius-sm)', padding:'4px 10px' }}>
                  <button style={{ background:'none',border:'none',color:'var(--text-primary)',cursor:'pointer',fontSize:16 }} onClick={() => updateQty(idx, item.quantite-1)}>−</button>
                  <span style={{ minWidth:24, textAlign:'center', fontWeight:600, fontSize:14 }}>{item.quantite}</span>
                  <button style={{ background:'none',border:'none',color:'var(--text-primary)',cursor:'pointer',fontSize:16 }} onClick={() => updateQty(idx, item.quantite+1)}>+</button>
                </div>
                <strong style={{ minWidth:80, textAlign:'right', color:'var(--violet-light)' }}>{(item.prix*item.quantite).toFixed(2)} DA</strong>
                <button className="btn-icon" onClick={() => remove(idx)} style={{ color:'var(--danger)' }}><Trash2 size={14}/></button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="card" style={{ position:'sticky', top:90 }}>
          <h3 style={{ fontSize:16, fontWeight:600, marginBottom:20 }}>Résumé de la commande</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:20 }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:14 }}>
              <span style={{ color:'var(--text-muted)' }}>Sous-total HT</span><strong>{total_ht.toFixed(2)} DA</strong>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:14 }}>
              <span style={{ color:'var(--text-muted)' }}>TVA 19%</span><strong>{(total_ttc-total_ht).toFixed(2)} DA</strong>
            </div>
            <hr className="divider" style={{ margin:'4px 0' }} />
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:18 }}>
              <span style={{ fontWeight:600 }}>Total TTC</span>
              <strong style={{ color:'var(--violet-light)' }}>{total_ttc.toFixed(2)} DA</strong>
            </div>
          </div>

          <div style={{ background:'rgba(34,211,165,0.08)', border:'1px solid rgba(34,211,165,0.2)', borderRadius:'var(--radius-md)', padding:12, marginBottom:20, fontSize:13 }}>
            <strong style={{ color:'var(--success)' }}>💳 Paiement à la livraison</strong>
            <p style={{ color:'var(--text-muted)', marginTop:4 }}>Vous payez uniquement à la réception de votre commande.</p>
          </div>

          <div className="form-group">
            <label>Adresse de livraison *</label>
            <textarea value={adresse} onChange={e=>setAdresse(e.target.value)} placeholder="Rue, quartier, ville..." rows={3} style={{ resize:'vertical' }} />
          </div>
          <div className="form-group">
            <label>Note (optionnel)</label>
            <input value={note} onChange={e=>setNote(e.target.value)} placeholder="Instructions spéciales..." />
          </div>

          <button className="btn btn-primary w-full" onClick={passer} disabled={loading}>
            <ShoppingBag size={16}/> {loading ? 'Commande en cours...' : 'Passer la commande'} <ArrowRight size={16}/>
          </button>
        </div>
      </div>
    </div>
  );
}
