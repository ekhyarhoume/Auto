# AutoParts — Frontend React (Vite)

## Prérequis
- Node.js >= 18
- Backend lancé sur http://localhost:5000

## Installation & démarrage

```bash
cd frontend-web
npm install
npm run dev
```

L'app sera disponible sur http://localhost:3000

## Thème
Palette violet extraite de l'image fournie :
- Violet principal : `#6B5CE7`
- Violet clair : `#8B7CF8`
- Fond sombre : `#0F0E1A` / `#1A1930`
- Succès : `#22D3A5` · Alerte : `#F5A623` · Danger : `#F05B5B`

## Pages implémentées

### Interface Client (public + authentifié)
| Route | Page |
|-------|------|
| `/catalogue` | Catalogue avec filtres par catégorie / recherche / pagination |
| `/catalogue/:id` | Détail d'un article avec ajout panier |
| `/panier` | Panier + formulaire commande en ligne |
| `/mes-commandes` | Historique des commandes (statut en temps réel) |
| `/devis` | Demandes de devis + réponses de l'admin |
| `/profil` | Modification du profil / mot de passe |
| `/login` | Connexion |
| `/register` | Inscription |

### Interface Admin (role: admin)
| Route | Page |
|-------|------|
| `/admin` | Dashboard : KPIs, graphiques CA, top articles |
| `/admin/articles` | CRUD articles avec gestion stock |
| `/admin/ventes` | Toutes les ventes + changement statut |
| `/admin/commandes` | Commandes en ligne uniquement |
| `/admin/achats` | Enregistrement achats + mise à jour stock |
| `/admin/clients` | Liste clients + activer/désactiver |
| `/admin/fournisseurs` | CRUD fournisseurs |
| `/admin/devis` | Validation/refus devis + réponse client |

## Structure des fichiers
```
src/
├── App.jsx                — Routeur + guards admin/client
├── main.jsx
├── index.css              — Thème violet complet
├── context/
│   └── AuthContext.jsx    — État d'authentification global
├── services/
│   └── api.js             — Toutes les requêtes API (axios)
├── components/
│   ├── AdminLayout.jsx    — Sidebar admin
│   └── ClientLayout.jsx   — Header client + panier
└── pages/
    ├── LoginPage.jsx
    ├── RegisterPage.jsx
    ├── admin/
    │   ├── DashboardPage.jsx
    │   ├── ArticlesPage.jsx
    │   ├── VentesPage.jsx
    │   ├── CommandesPage.jsx
    │   ├── AchatsPage.jsx
    │   ├── ClientsPage.jsx
    │   ├── FournisseursPage.jsx
    │   └── DevisAdminPage.jsx
    └── client/
        ├── CataloguePage.jsx
        ├── ArticleDetail.jsx
        ├── PanierPage.jsx
        ├── MesCommandesPage.jsx
        ├── DevisClientPage.jsx
        └── ProfilPage.jsx
```
