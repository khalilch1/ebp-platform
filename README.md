# EBPOrder — Plateforme de passation de commandes

Plateforme e-commerce B2B connectée à vos bases EBP via une base de synchronisation SQL Server.

---

## Architecture globale

```
[EBP Client] ──(Moulinette WinDev)──► [SQL Server Synchro] ◄──► [API Node.js] ◄──► [Frontend React]
                                              ▲
                                    (Clients, Articles, Images)
                                    
[Frontend React] ──(Validation commande)──► [API Node.js]
                                              │
                                              ▼
                                    [Fichier .TXT commande]
                                              │
                                              ▼
                                    [Moulinette WinDev SDK EBP]
                                              │
                                              ▼
                                    [Injection dans EBP Client]
```

---

## Structure du projet

```
ebp-platform/
├── backend/                  # API Node.js + Express
│   ├── server.js             # Point d'entrée
│   ├── db.js                 # Pool SQL Server
│   ├── .env.example          # Variables à configurer
│   ├── database_setup.sql    # Tables SQL à créer
│   ├── routes/
│   │   ├── auth.js           # Login / Changement mot de passe
│   │   ├── products.js       # Articles du catalogue
│   │   ├── orders.js         # Commandes + génération TXT
│   │   └── client.js         # Profil client
│   ├── middleware/
│   │   └── auth.js           # JWT middleware
│   └── utils/
│       └── orderGenerator.js # Générateur fichier TXT EBP SDK ⚠️ À ADAPTER
│
├── frontend/                 # React SPA
│   └── src/
│       ├── pages/
│       │   ├── LoginPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── CataloguePage.jsx
│       │   ├── PanierPage.jsx
│       │   ├── OrdersPage.jsx
│       │   └── ComptePage.jsx
│       ├── context/
│       │   ├── AuthContext.jsx  # JWT + user state
│       │   └── CartContext.jsx  # Panier state
│       └── utils/
│           └── api.js           # Axios + intercepteurs
│
├── docker-compose.yml
└── README.md
```

---

## Installation

### 1. Prérequis
- Node.js 18+
- Accès SQL Server (base de synchro)

### 2. Base de données
Exécuter `backend/database_setup.sql` sur votre base de synchro SQL Server.

### 3. Backend

```bash
cd backend
cp .env.example .env
# Éditer .env avec vos paramètres SQL Server et JWT secret
npm install
npm run dev
```

### 4. Frontend

```bash
cd frontend
npm install
# Créer .env.local avec :
# REACT_APP_API_URL=http://votre-serveur:3001/api
npm start
```

### 5. Docker (production)

```bash
cp backend/.env.example .env
# Éditer .env
docker-compose up -d
```

---

## Configuration SQL Server

Dans votre `.env` :

| Variable | Description |
|----------|-------------|
| `DB_SERVER` | Adresse du serveur SQL |
| `DB_DATABASE` | Nom de la base de synchro |
| `DB_USER` | Utilisateur SQL |
| `DB_PASSWORD` | Mot de passe |
| `DB_TRUST_SERVER_CERTIFICATE` | `true` pour un serveur local/dev |

---

## Créer un compte client

```sql
-- Générer le hash bcrypt depuis Node.js :
-- const bcrypt = require('bcryptjs');
-- console.log(await bcrypt.hash('MonMotDePasse', 12));

INSERT INTO plateforme_users (email, password_hash, code_client, nom_societe, actif)
VALUES ('client@monentreprise.fr', '$2a$12$HASH_ICI', 'CLI001', 'Mon Entreprise', 1);
```

---

## Images articles

Les images sont servies depuis `backend/images_articles/`.
La moulinette WinDev doit déposer les images dans ce dossier.
Le champ `ImagePath` dans la table `Articles` doit contenir le nom du fichier (ex: `REF001.jpg`).

---

## Fichiers TXT commandes

Les fichiers sont générés dans `ORDERS_OUTPUT_PATH` (défaut : `./orders_output`).

⚠️ **Le format du fichier TXT est provisoire.** Adapter `backend/utils/orderGenerator.js`
selon la spécification exacte du SDK EBP une fois fournie.

---

## Flux de données

1. La moulinette WinDev synchronise Clients + Articles vers la base SQL Server
2. Le client se connecte avec son email/mot de passe
3. Son code client est lié à son compte → accès uniquement à ses articles
4. Il compose un panier et valide la commande
5. L'API génère un fichier `.txt` dans `orders_output/`
6. La moulinette WinDev détecte le fichier et l'injecte via SDK EBP

---

## Sécurité

- Authentification JWT (expiration 8h)
- Rate limiting sur l'API et le login
- Isolation des données par code client
- CORS configuré sur le domaine frontend
- Helmet pour les headers HTTP

---

## Personnalisation

- **Logo / Nom :** Chercher `EBPOrder` dans les composants
- **Format TXT :** `backend/utils/orderGenerator.js`
- **Champs Articles :** Adapter la table `Articles` selon votre schéma EBP
- **Conditions de paiement / livraison :** À ajouter dans le flow commande
