import { useState, useEffect } from 'react';
import { statsAPI } from '../../services/api';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { Package, ShoppingCart, Users, TrendingUp, AlertTriangle, Clock, FileText, DollarSign } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler);

const VIOLET = '#6B5CE7';
const VIOLET_L = '#8B7CF8';
const GREEN = '#22D3A5';
const ORANGE = '#F5A623';
const RED = '#F05B5B';
const BLUE = '#5BC8F5';

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#A89FCC', font: { size: 12 } } } },
  scales: {
    x: { ticks: { color: '#6B6490' }, grid: { color: 'rgba(107,92,231,0.08)' } },
    y: { ticks: { color: '#6B6490' }, grid: { color: 'rgba(107,92,231,0.08)' } },
  },
};

export default function DashboardPage() {
  const [kpis, setKpis]         = useState(null);
  const [ventesPer, setVentesPer] = useState([]);
  const [topArticles, setTop]   = useState([]);
  const [parType, setParType]   = useState([]);
  const [period, setPeriod]     = useState({ dateDebut: '', dateFin: '' });
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [k, v, t, pt] = await Promise.all([
        statsAPI.dashboard(),
        statsAPI.ventesParPeriode(period),
        statsAPI.articlesTop({ limit: 8, type: 'plus' }),
        statsAPI.ventesParType(),
      ]);
      setKpis(k.data);
      setVentesPer(v.data.data);
      setTop(t.data);
      setParType(pt.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const kpiCards = kpis ? [
    { label: 'Articles en stock',  value: kpis.totalArticles,      icon: Package,      color: 'violet', sub: `${kpis.articlesRupture} en rupture` },
    { label: 'Recette du jour',    value: `${kpis.recetteJour?.toFixed(2)} DA`, icon: DollarSign, color: 'green', sub: `${kpis.ventesAujourdhui} ventes` },
    { label: 'Clients actifs',     value: kpis.totalClients,       icon: Users,        color: 'blue',   sub: 'inscrits' },
    { label: 'Commandes en attente', value: kpis.commandesEnAttente, icon: Clock,      color: 'orange', sub: 'à traiter' },
    { label: 'Devis en attente',   value: kpis.devisEnAttente,     icon: FileText,     color: 'red',    sub: 'à valider' },
    { label: 'Fournisseurs',       value: kpis.totalFournisseurs,  icon: TrendingUp,   color: 'violet', sub: 'actifs' },
  ] : [];

  // Chart data
  const barData = {
    labels: ventesPer.map(d => d._id),
    datasets: [{
      label: 'Recette (DA)',
      data: ventesPer.map(d => d.recette?.toFixed(2)),
      backgroundColor: 'rgba(107,92,231,0.5)',
      borderColor: VIOLET,
      borderWidth: 2,
      borderRadius: 6,
    }],
  };

  const lineData = {
    labels: ventesPer.map(d => d._id),
    datasets: [{
      label: 'Nb de ventes',
      data: ventesPer.map(d => d.nbVentes),
      borderColor: GREEN,
      backgroundColor: 'rgba(34,211,165,0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointBackgroundColor: GREEN,
    }],
  };

  const doughnutData = {
    labels: parType.map(t => t._id === 'sur_place' ? 'Sur place' : 'En ligne'),
    datasets: [{
      data: parType.map(t => t.count),
      backgroundColor: [VIOLET, GREEN],
      borderColor: '#1A1930',
      borderWidth: 3,
    }],
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:700 }}>Tableau de bord</h1>
          <p style={{ color:'var(--text-muted)', fontSize:14, marginTop:4 }}>Vue d'ensemble de votre activité</p>
        </div>
        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          <input type="date" value={period.dateDebut} onChange={e => setPeriod(p=>({...p, dateDebut:e.target.value}))} style={{ width:160 }} />
          <input type="date" value={period.dateFin}   onChange={e => setPeriod(p=>({...p, dateFin:e.target.value}))}   style={{ width:160 }} />
          <button className="btn btn-primary btn-sm" onClick={loadAll}>Actualiser</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid-4" style={{ marginBottom:28 }}>
        {kpiCards.map((k, i) => {
          const Icon = k.icon;
          return (
            <div className="stat-card" key={i}>
              <div className={`stat-icon ${k.color}`}>
                <Icon size={22} color={k.color === 'violet' ? VIOLET_L : k.color === 'green' ? GREEN : k.color === 'orange' ? ORANGE : k.color === 'red' ? RED : BLUE} />
              </div>
              <div className="stat-info">
                <div className="stat-label">{k.label}</div>
                <div className="stat-value">{k.value}</div>
                <div className="stat-sub">{k.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts row 1 */}
      <div className="grid-2" style={{ marginBottom:24 }}>
        <div className="card">
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:20 }}>Recette par jour</h3>
          <div style={{ height:220 }}>
            {ventesPer.length > 0
              ? <Bar data={barData} options={{ ...chartDefaults, plugins:{ ...chartDefaults.plugins, legend:{ display:false } } }} />
              : <div className="empty-state"><div className="empty-icon">📊</div><p>Aucune donnée pour cette période</p></div>
            }
          </div>
        </div>
        <div className="card">
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:20 }}>Nombre de ventes</h3>
          <div style={{ height:220 }}>
            {ventesPer.length > 0
              ? <Line data={lineData} options={{ ...chartDefaults, plugins:{ ...chartDefaults.plugins, legend:{ display:false } } }} />
              : <div className="empty-state"><div className="empty-icon">📈</div><p>Aucune donnée</p></div>
            }
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid-2">
        {/* Top articles */}
        <div className="card">
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:20 }}>Articles les plus vendus</h3>
          {topArticles.length === 0
            ? <div className="empty-state"><div className="empty-icon">📦</div><p>Aucune vente enregistrée</p></div>
            : topArticles.map((a, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
                <span style={{ width:24, height:24, borderRadius:6, background:'var(--violet-glow)', color:'var(--violet-light)', fontSize:11, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{i+1}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:500, color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.nom}</div>
                  <div style={{ fontSize:11, color:'var(--text-muted)' }}>{a.reference}</div>
                </div>
                <div style={{ fontSize:13, fontWeight:600, color:'var(--violet-light)', flexShrink:0 }}>{a.totalQte} vendus</div>
              </div>
            ))
          }
        </div>

        {/* Doughnut ventes par type */}
        <div className="card" style={{ display:'flex', flexDirection:'column', alignItems:'center' }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:20, alignSelf:'flex-start' }}>Ventes par canal</h3>
          <div style={{ height:200, width:200 }}>
            {parType.length > 0
              ? <Doughnut data={doughnutData} options={{ ...chartDefaults, scales:undefined, cutout:'65%' }} />
              : <div className="empty-state"><div className="empty-icon">🍩</div><p>Aucune donnée</p></div>
            }
          </div>
          <div style={{ display:'flex', gap:24, marginTop:16 }}>
            {parType.map((t, i) => (
              <div key={i} style={{ textAlign:'center' }}>
                <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:4 }}>{t._id === 'sur_place' ? 'Sur place' : 'En ligne'}</div>
                <div style={{ fontSize:18, fontWeight:700, color: i===0 ? VIOLET_L : GREEN }}>{t.count}</div>
                <div style={{ fontSize:11, color:'var(--text-muted)' }}>{t.total?.toFixed(0)} DA</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
