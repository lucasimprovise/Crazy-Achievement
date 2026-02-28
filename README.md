# 🏆 CRAZY ACHIEVEMENT

**Tracker de succès Steam communautaire pour chasseurs de succès.**  
Connecte ton compte Steam via OAuth, suis ta progression, consulte les guides de la communauté et reçois des suggestions IA personnalisées.

---

## ✨ Features

- **🎮 Connexion Steam OpenID** — Login sécurisé, aucun mot de passe stocké
- **📊 Dashboard complet** — Bibliothèque, taux de complétion, barres de progression par tier
- **🏆 Salle des 100%** — Tous tes jeux parfaitement complétés en un coup d'œil
- **🗺️ Guides communautaires** — Lien externe, conseil, difficulté, tags (missable, online...) et votes +/- par succès
- **⚡ Suggestions IA** — Analyse ton profil et recommande tes prochains 100% (Groq / Gemini / Anthropic)
- **🥇 Leaderboard** — Classement global, top du mois, et classement par jeu
- **🔒 API sécurisée** — Clés Steam et IA côté serveur uniquement, jamais exposées au client

---

## 🚀 Installation

### Prérequis
- Node.js 18+
- Une [clé API Steam](https://steamcommunity.com/dev/apikey)
- Une clé IA gratuite — [Groq](https://console.groq.com) (recommandé) ou [Gemini](https://aistudio.google.com)
- Profil Steam **public** (Paramètres → Confidentialité → Visibilité sur mes jeux → Tout le monde)

### Setup

```bash
# Clone le repo
git clone https://github.com/TON_USERNAME/crazy-achievement.git
cd crazy-achievement

# Installe toutes les dépendances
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
# ── Steam ──────────────────────────────────────
STEAM_API_KEY=xxxxxxxxxxxxxxxxxxxxx       # steamcommunity.com/dev/apikey
JWT_SECRET=random_string_min_32_chars    # node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:3001
PORT=3001

# ── IA — choisir UN provider ───────────────────
AI_PROVIDER=groq                          # groq | gemini | anthropic

# Groq (GRATUIT) → console.groq.com
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx

# Gemini (GRATUIT) → aistudio.google.com
# GEMINI_API_KEY=AIzaxxxxxxxxxxxxxxxxx

# Anthropic (payant) → console.anthropic.com
# ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxx
```

---

## 📁 Structure du projet

```
crazy-achievement/
├── server/                       # API Express (Node.js)
│   ├── index.js                  # Point d'entrée
│   ├── database.js               # SQLite (guides + leaderboard)
│   ├── data/                     # crazy.db — ignoré par git
│   ├── middleware/
│   │   └── auth.js               # Validation JWT
│   └── routes/
│       ├── auth.js               # Steam OpenID 2.0
│       ├── steam.js              # Proxy API Steam
│       ├── ai.js                 # Suggestions IA (multi-provider)
│       ├── guides.js             # CRUD guides communautaires + votes
│       └── leaderboard.js        # Classements joueurs
└── client/                       # Frontend React (Vite)
    └── src/
        ├── App.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── GameDetailPage.jsx  # Succès + guides par jeu
        │   └── LeaderboardPage.jsx
        ├── components/
        │   ├── Nav.jsx
        │   ├── StatsBar.jsx
        │   ├── GameCard.jsx
        │   ├── CompletedCard.jsx
        │   ├── SuggestionCard.jsx
        │   ├── LoadingScreen.jsx
        │   ├── AchievementRow.jsx  # Ligne succès avec guides
        │   ├── GuideCard.jsx       # Carte guide communautaire
        │   └── GuideForm.jsx       # Formulaire soumission guide
        ├── hooks/
        │   ├── useSteamData.js
        │   ├── useAISuggestions.js
        │   ├── useGuides.js
        │   ├── useGameDetail.js
        │   └── useLeaderboard.js
        ├── utils/
        │   └── helpers.js
        └── styles/
            └── globals.css         # Design system Persona 5
```

---

## 🎭 Design

Inspiré de **Persona 5** — palette rouge/noir/blanc, coupes diagonales, typographie bold condensed, animations cinétiques.  
Fonts : **Bebas Neue** (display) + **Barlow Condensed** (UI) + **Barlow** (body)

---

## 🔐 Sécurité

- Authentification via **Steam OpenID 2.0** (standard officiel, aucun mot de passe)
- Clés API jamais exposées au client (proxy serveur)
- JWT signé, expiration 7 jours
- Base de données locale SQLite, aucune donnée sensible stockée

---

## 📦 Déploiement

```bash
# Build du client
npm run build

# Le serveur peut servir le client buildé en production
# Mettre à jour CLIENT_URL et SERVER_URL pour ton domaine en production
```

Compatible **Railway**, **Render**, **VPS**, ou tout hébergeur Node.js.

> ⚠️ Ne pas commiter `server/.env` ni `server/data/` — déjà exclus dans `.gitignore`

---

Made with ❤️ par un chasseur de succès, pour les chasseurs de succès.
