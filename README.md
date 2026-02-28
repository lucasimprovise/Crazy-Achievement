# 🏆 CRAZY ACHIEVEMENT

**Steam achievement tracker pour chasseurs de succès.**  
Connecte ton compte Steam via OAuth, analyse tes 100%, et reçois des suggestions IA personnalisées grâce à Claude.

---

## ✨ Features

- **🎮 Connexion Steam OpenID** — Login sécurisé, aucun mot de passe stocké
- **📊 Dashboard complet** — Bibliothèque, taux de complétion, barres de progression
- **🏆 Salle des 100%** — Tous tes jeux parfaitement complétés
- **⚡ Suggestions IA** — Claude analyse ton profil et recommande tes prochains 100%
- **🔒 API sécurisée** — Clé Steam et Anthropic côté serveur uniquement

---

## 🚀 Installation

### Prérequis
- Node.js 18+
- Une [clé API Steam](https://steamcommunity.com/dev/apikey)
- Une [clé API Anthropic](https://console.anthropic.com/)
- Profil Steam **public**

### Setup

```bash
# Clone le repo
git clone https://github.com/TON_USERNAME/crazy-achievement.git
cd crazy-achievement

# Install toutes les dépendances
npm run install:all

# Configure le serveur
cp server/.env.example server/.env
# Remplis les variables dans server/.env

# Lance en développement
npm run dev
```

Le client tourne sur `http://localhost:5173`  
Le serveur tourne sur `http://localhost:3001`

---

## ⚙️ Configuration `server/.env`

```env
STEAM_API_KEY=xxxxxxxxxxxxxxxxxxxxx       # steamcommunity.com/dev/apikey
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxx      # console.anthropic.com
JWT_SECRET=random_string_min_32_chars    # openssl rand -base64 32
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:3001
PORT=3001
```

---

## 📁 Structure du projet

```
crazy-achievement/
├── server/                     # API Express (Node.js)
│   ├── index.js                # Point d'entrée serveur
│   ├── middleware/
│   │   └── auth.js             # Validation JWT
│   └── routes/
│       ├── auth.js             # Steam OpenID OAuth
│       ├── steam.js            # Proxy API Steam
│       └── ai.js               # Suggestions Claude
└── client/                     # Frontend React (Vite)
    └── src/
        ├── App.jsx
        ├── context/
        │   └── AuthContext.jsx # Gestion auth globale
        ├── pages/
        │   ├── LoginPage.jsx   # Page de connexion
        │   └── DashboardPage.jsx
        ├── components/
        │   ├── Nav.jsx
        │   ├── StatsBar.jsx
        │   ├── GameCard.jsx
        │   ├── CompletedCard.jsx
        │   ├── SuggestionCard.jsx
        │   └── LoadingScreen.jsx
        ├── hooks/
        │   ├── useSteamData.js     # Fetch + cache des données Steam
        │   └── useAISuggestions.js # Appels à l'API Claude
        ├── utils/
        │   └── helpers.js
        └── styles/
            └── globals.css         # Design system Persona 5
```

---

## 🎭 Design

Inspiré de la licence **Persona** — palette rouge/noir/blanc, coupes diagonales, typographie bold condensed, animations cinétiques.  
Fonts: **Bebas Neue** (display) + **Barlow Condensed** (UI) + **Barlow** (body)

---

## 🔐 Sécurité

- Authentification via **Steam OpenID 2.0** (standard officiel)
- Clés API jamais exposées au client (proxy serveur)
- JWT signé avec expiration 7 jours
- Aucune donnée sensible stockée côté base de données

---

## 📦 Déploiement

```bash
# Build du client
npm run build

# Le serveur sert aussi le client buildé en production
# Configurer CLIENT_URL et SERVER_URL pour ton domaine
```

Compatible Railway, Render, VPS, ou tout hébergeur Node.js.

---

Made with ❤️ by un chasseur de succès, pour les chasseurs de succès.

---

## 🗺️ Guides communautaires

Chaque jeu dispose d'une page détail accessible en cliquant dessus, qui affiche :
- La liste complète des succès avec icônes, descriptions, et rareté globale (% joueurs)
- Les succès cachés révélés
- Pour chaque succès : les guides soumis par la communauté (lien externe, conseil, difficulté, tags)
- Système de vote (+1 / -1) pour mettre en avant les meilleurs guides
- Filtres : tous / débloqués / à débloquer / avec guide / rares

La base de données SQLite est stockée dans `server/data/crazy.db` (ignoré par git).
