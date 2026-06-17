// MesCommandesPage.jsx
import { useState, useEffect } from 'react';
import { commandeAPI } from '../../services/api';
import { Package } from 'lucide-react';
import toast from 'react-hot-toast';

const statutBadge = { en_attente:'badge-orange', confirmee:'badge-violet', livree:'badge-green', annulee:'badge-red' };
const statutLabel = { en_attente:'En attente', confirmee:'Confirmée', livree:'Livrée', annulee:'Annulée' };

export default function MesCommandesPage() {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    commandeAPI.list()
      .then(r => setCommandes(r.data))
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <h1 style={{ fontSize:22, fontWeight:700, marginBottom:24 }}>Mes commandes</h1>
      {commandes.length === 0
        ? <div className="empty-state"><div className="empty-icon"><Package size={48} opacity={0.3}/></div><h3>Aucune commande</h3><p>Vous n'avez pas encore passé de commande.</p></div>
        : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {commandes.map(c => (
              <div className="card" key={c._id}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                  <div>
                    <strong style={{ fontFamily:'monospace', fontSize:15 }}>{c.numero}</strong>
                    <span style={{ marginLeft:12 }} className={`badge ${statutBadge[c.statut]}`}>{statutLabel[c.statut]}</span>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:18, fontWeight:700, color:'var(--violet-light)' }}>{c.total_ttc?.toFixed(2)} DA</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)' }}>{new Date(c.createdAt).toLocaleDateString('fr-FR')}</div>
                  </div>
                </div>
                {c.adresse_livraison && <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:10 }}>📍 {c.adresse_livraison}</p>}
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {c.lignes?.map((l,i) => (
                    <span key={i} style={{ background:'var(--bg-card2)', borderRadius:'var(--radius-sm)', padding:'4px 10px', fontSize:12, color:'var(--text-secondary)' }}>
                      {l.nom} ×{l.quantite}
                    </span>
                  ))}
                </div>
                <div style={{ marginTop:12, fontSize:12, color:'var(--success)' }}>💳 Paiement à la livraison</div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
}
