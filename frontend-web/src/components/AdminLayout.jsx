import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Package, ShoppingCart, Truck, Users,
  Building2, FileText, ClipboardList, LogOut, Bell, ChevronRight
} from 'lucide-react';

const navItems = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { section: 'Catalogue' },
  { to: '/admin/articles',    label: 'Articles',       icon: Package },
  { section: 'Transactions' },
  { to: '/admin/ventes',      label: 'Ventes',         icon: ShoppingCart },
  { to: '/admin/commandes',   label: 'Commandes',      icon: ClipboardList },
  { to: '/admin/achats',      label: 'Achats',         icon: Truck },
  { to: '/admin/devis',       label: 'Devis',          icon: FileText },
  { section: 'Gestion' },
  { to: '/admin/clients',     label: 'Clients',        icon: Users },
  { to: '/admin/fournisseurs',label: 'Fournisseurs',   icon: Building2 },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">AP</div>
          <div>
            <div className="logo-text">AutoParts</div>
            <div className="logo-sub">Administration</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, i) => {
            if (item.section) return (
              <div key={i} className="nav-section-label">{item.section}</div>
            );
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <Icon size={17} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px', borderRadius:8, background:'var(--bg-card2)', marginBottom:8 }}>
            <div className="topbar-avatar" style={{width:32,height:32,fontSize:11}}>
              {user?.prenom?.[0]}{user?.nom?.[0]}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:600,color:'var(--text-primary)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user?.prenom} {user?.nom}</div>
              <div style={{fontSize:11,color:'var(--text-muted)'}}>Administrateur</div>
            </div>
          </div>
          <button className="nav-item" onClick={handleLogout} style={{color:'var(--danger)'}}>
            <LogOut size={17} /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title" />
          <div className="topbar-right">
            <button className="btn-icon"><Bell size={18} /></button>
            <div className="topbar-avatar">
              {user?.prenom?.[0]}{user?.nom?.[0]}
            </div>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
