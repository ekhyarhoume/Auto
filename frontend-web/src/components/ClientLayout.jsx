import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, User, Menu, X, LogOut, Package } from 'lucide-react';

function useCart() {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; }
  });
  const count = cart.reduce((s, i) => s + i.quantite, 0);
  return { cart, count };
}

export default function ClientLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header style={{
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to="/catalogue" style={{ display:'flex', alignItems:'center', gap:12, textDecoration:'none' }}>
            <div style={{ width:38,height:38, background:'linear-gradient(135deg,var(--violet),var(--violet-light))', borderRadius:8, display:'flex',alignItems:'center',justifyContent:'center', fontWeight:700, color:'#fff', fontSize:14, boxShadow:'var(--shadow-violet)' }}>AP</div>
            <span style={{ fontSize:18, fontWeight:700, color:'var(--text-primary)' }}>AutoParts</span>
          </Link>

          {/* Nav links desktop */}
          <nav style={{ display:'flex', gap:4 }} className="desktop-nav">
            <Link to="/catalogue" className="nav-item" style={{ width:'auto' }}>Catalogue</Link>
            {user && <Link to="/mes-commandes" className="nav-item" style={{ width:'auto' }}>Mes commandes</Link>}
            {user && <Link to="/devis" className="nav-item" style={{ width:'auto' }}>Devis</Link>}
          </nav>

          {/* Right */}
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <Link to="/panier" style={{ position:'relative' }}>
              <button className="btn-icon">
                <ShoppingCart size={18} />
                {count > 0 && <span style={{
                  position:'absolute', top:-6, right:-6,
                  background:'var(--violet)', color:'#fff',
                  fontSize:10, fontWeight:700, borderRadius:999,
                  padding:'1px 5px', minWidth:16, textAlign:'center'
                }}>{count}</span>}
              </button>
            </Link>
            {user ? (
              <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                <Link to="/profil" className="btn btn-outline btn-sm" style={{ padding:'6px 12px' }}>
                  <User size={15} /> {user.prenom}
                </Link>
                <button className="btn btn-outline btn-sm" onClick={() => { logout(); navigate('/login'); }}>
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <div style={{ display:'flex', gap:8 }}>
                <Link to="/login" className="btn btn-outline btn-sm">Connexion</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Inscription</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px' }}>
        <Outlet />
      </main>

      {/* Footer */}
      <footer style={{ background:'var(--bg-card)', borderTop:'1px solid var(--border)', padding:'24px', textAlign:'center', color:'var(--text-muted)', fontSize:13 }}>
        © 2024 AutoParts — Gestion de pièces automobiles
      </footer>
    </div>
  );
}
