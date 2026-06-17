# AutoParts — Projet Full Stack Complet

## Architecture

```
autoparts/
├── backend/          Node.js + Express + MongoDB
├── frontend-web/     React + Vite (thème violet)
└── flutter-app/      Flutter Mobile (Android/iOS)
```

## Lancement en 3 étapes

### 1. Backend (à faire EN PREMIER)
```bash
cd backend
npm install
cp .env.example .env
npm run seed        # Injecte 100 articles réels
npm run dev         # http://localhost:5000
```

### 2. Frontend React (admin + client web)
```bash
cd frontend-web
npm install
npm run dev         # http://localhost:3000
```

### 3. Flutter Mobile
```bash
cd flutter-app
flutter pub get
# Modifier lib/utils/constants.dart → kBaseUrl si besoin
flutter run
```

## Comptes de connexion
| Rôle    | Email                         | Mot de passe |
|---------|-------------------------------|--------------|
| Admin   | admin@autoparts.dz            | admin123     |
| Client  | mohamed.benali@gmail.com      | client123    |
| Client  | amira.khelifi@gmail.com       | client123    |

## Communication entre les 3
```
Flutter  ──── HTTP/JWT ──▶ Node.js ──── Mongoose ──▶ MongoDB
React    ──── HTTP/JWT ──▶ Node.js
                (même backend, même base de données)
```

## Fonctionnalités
- Auth JWT (register, login, rôles admin/client)
- 100 articles réels (pièces auto depuis fichier Excel)
- Catalogue avec recherche, filtres, pagination
- Ventes sur place + commandes en ligne
- Paiement à la livraison obligatoire (commandes en ligne)
- Panier persistant (Flutter + React)
- Historique commandes client
- Demandes de devis + validation admin
- Achats fournisseurs avec mise à jour stock
- Dashboard admin avec graphiques
- Statistiques : CA, top articles, ventes par canal
- CRUD : articles, clients, fournisseurs
