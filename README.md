# TaskFlow — Application Kanban full-stack

Projet de démonstration construit pour illustrer les compétences demandées dans l'annonce
**Développeur Web** (Consult Collab) : frontend moderne, backend robuste, base de données
relationnelle, sécurité, versionnement Git et containerisation Docker.

## Ce que ce projet démontre (par rapport à l'annonce)

| Compétence demandée | Où elle est démontrée |
|---|---|
| HTML, CSS, JavaScript | `client/` — markup sémantique, CSS custom (pas de framework CSS), JS moderne (ES modules) |
| Framework frontend (React) | `client/src` — React 18, React Router, hooks, contexte d'authentification |
| Backend (Node.js/Express) | `server/src` — API REST Express, middlewares, validation |
| Base de données SQL (PostgreSQL) | `server/db/schema.sql` — schéma relationnel normalisé (users → boards → columns → tasks) |
| Sécurité | Mots de passe hashés (bcrypt), authentification JWT, validation des entrées, vérification de propriété sur chaque ressource |
| Git | `.gitignore` prêt, structure claire pour un historique de commits propre |
| Docker | `docker-compose.yml` — 3 services (PostgreSQL, API, frontend) entièrement containerisés |
| Résolution de problèmes / optimisation | Requêtes SQL indexées, mises à jour optimistes côté client, gestion d'erreurs centralisée |

## Vérifications effectuées

- `npm install` sans erreur côté `server/` et côté `client/`
- Tous les fichiers `server/src/**/*.js` passent `node --check` (syntaxe valide)
- Le serveur Express démarre et répond correctement sur `/api/health`
- Testé sans base de données connectée : les routes qui en dépendent renvoient une erreur
  500 propre (gérée par le middleware d'erreurs central) au lieu de crasher le process
- Le frontend Vite démarre, les pages Connexion/Inscription s'affichent et naviguent
  correctement, le formulaire d'inscription appelle bien l'API (CORS fonctionnel), et
  l'erreur renvoyée par le serveur (faute de base de données) s'affiche proprement dans l'UI
- **Non testé ici** : le flux complet avec une vraie base PostgreSQL (l'environnement de
  développement utilisé pour construire ce projet n'a pas Docker/PostgreSQL disponible) —
  à vérifier via `docker compose up --build`, qui inclut PostgreSQL
- `npm audit` signale des vulnérabilités modérées dans des dépendances de **développement**
  uniquement : `esbuild`/`vite` (n'affecte que le serveur de dev local, pas le build de
  production servi par nginx) et `react-router` (concerne un cas SSR/redirection non utilisé
  ici). À surveiller mais non bloquant pour une démo ; envisager `npm audit fix --force`
  (mise à jour majeure) avant une mise en production réelle

## Fonctionnalités

- Inscription / connexion (JWT), mot de passe hashé avec bcrypt
- Un tableau de démarrage est créé automatiquement à l'inscription
- Plusieurs tableaux Kanban par utilisateur
- Colonnes "À faire / En cours / Terminé" avec tâches (titre, description, priorité, échéance)
- Glisser-déposer natif (HTML5 Drag & Drop, sans dépendance externe) pour déplacer les tâches entre colonnes
- CRUD complet sur les tâches (créer, modifier, déplacer, supprimer)

## Lancer le projet avec Docker (recommandé)

Prérequis : [Docker](https://www.docker.com/) et Docker Compose installés.

```bash
cd taskflow
docker compose up --build
```

- Frontend : http://localhost:5173
- API : http://localhost:4000/api/health
- PostgreSQL : localhost:5432 (utilisateur `taskflow`, mot de passe `taskflow`, base `taskflow`)

Le schéma SQL (`server/db/schema.sql`) est appliqué automatiquement au premier démarrage du
conteneur PostgreSQL.

Pour tout arrêter et repartir de zéro (y compris les données) :

```bash
docker compose down -v
```

## Lancer le projet sans Docker (développement)

Il faut une instance PostgreSQL locale et Node.js 20+.

```bash
# 1. Créer la base et appliquer le schéma
createdb taskflow
psql taskflow -f server/db/schema.sql

# 2. Backend
cd server
cp .env.example .env   # ajuster DATABASE_URL si besoin
npm install
npm run dev             # démarre sur http://localhost:4000

# 3. Frontend (dans un autre terminal)
cd client
cp .env.example .env
npm install
npm run dev             # démarre sur http://localhost:5173
```

## Déployer une démo en ligne (Render + Vercel)

Le backend a besoin d'un compte **Render** (backend + PostgreSQL) et le frontend d'un
compte **Vercel** — les deux s'inscrivent en un clic via GitHub, en quelques secondes.
Aucune carte bancaire requise pour les plans gratuits utilisés ici.

### 1. Backend + base de données — Render

1. Crée un compte sur [render.com](https://render.com) en te connectant avec GitHub
   (bouton "Log in with GitHub").
2. Dans le dashboard Render, clique **New +** → **Blueprint**.
3. Connecte le dépôt `valofils/taskflow` (autorise Render à accéder à ton compte
   GitHub si demandé).
4. Render détecte automatiquement le fichier [`render.yaml`](render.yaml) à la racine
   du dépôt et propose de créer deux ressources : le service web `taskflow-api` et la
   base `taskflow-db`. L'écran de review te laisse choisir le plan de chacune —
   sélectionne **Free** pour les deux, puis clique **Apply**.
5. Le premier déploiement prend quelques minutes (installation des dépendances +
   application automatique du schéma SQL au démarrage). Une fois prêt, note l'URL du
   service web, du type `https://taskflow-api.onrender.com` (visible en haut de la
   page du service).
6. Vérifie que ça fonctionne : `https://taskflow-api-xxxx.onrender.com/api/health`
   doit répondre `{"status":"ok"}`.

> ⚠️ La base PostgreSQL gratuite de Render **expire au bout de 30 jours** (limite
> Render, pas TaskFlow). Passé ce délai tu as 14 jours de grâce pour la passer en
> payant avant suppression définitive des données. Pour une démo de portfolio, le plus
> simple est de la recréer (même procédure) quand elle approche de l'expiration.

> Le plan gratuit de Render met le service en veille après 15 minutes d'inactivité —
> la première requête après une pause peut prendre 30-60 secondes le temps qu'il se
> réveille. Normal pour une démo, pas pour de la production.

### 2. Frontend — Vercel

1. Crée un compte sur [vercel.com](https://vercel.com) en te connectant avec GitHub.
2. **Add New...** → **Project** → importe le dépôt `valofils/taskflow`.
3. Dans la configuration du projet :
   - **Root Directory** : `client` (important — sinon Vercel essaiera de builder le
     dépôt entier)
   - **Framework Preset** : Vite (normalement détecté automatiquement)
   - **Environment Variables** : ajoute `VITE_API_URL` avec la valeur
     `https://taskflow-api.onrender.com/api` (remplace par l'URL exacte notée à
     l'étape précédente, avec `/api` à la fin)
4. Clique **Deploy**. Après quelques dizaines de secondes, Vercel donne une URL du
   type `https://taskflow-xxxx.vercel.app`.

### 3. Reconnecter le backend au frontend (CORS)

Le `render.yaml` pointe `CORS_ORIGIN` vers une URL Vercel provisoire
(`https://taskflow.vercel.app`). Une fois l'URL Vercel réelle connue :

1. Retourne sur le dashboard Render → service `taskflow-api` → **Environment**.
2. Modifie `CORS_ORIGIN` pour y mettre l'URL Vercel exacte (sans `/` final), ex :
   `https://taskflow-xxxx.vercel.app`.
3. Enregistre — Render redéploie automatiquement avec la nouvelle valeur.

### 4. Mettre à jour le portfolio

Une fois les deux liens obtenus, mets à jour le lien "Voir le projet →" de la carte
TaskFlow dans le portfolio (`index.html`, section `#projects`) avec l'URL Vercel.

## Structure du projet

```
taskflow/
├── docker-compose.yml
├── server/                # API Node.js/Express
│   ├── src/
│   │   ├── routes/        # auth, boards, columns, tasks
│   │   ├── middleware/     # authentification JWT
│   │   ├── utils/          # helpers (ownership, async handler)
│   │   ├── db.js
│   │   └── index.js
│   └── db/schema.sql
└── client/                 # Frontend React (Vite)
    └── src/
        ├── pages/           # Login, Register, Dashboard, Board
        ├── components/      # Navbar, Column, TaskCard, TaskModal
        ├── context/         # AuthContext
        └── api/client.js    # wrapper fetch + JWT
```

## Limites connues (assumées pour un projet de démonstration)

- Pas de réinitialisation de mot de passe ni de vérification d'email
- Pas d'ajout/suppression de colonnes depuis l'interface (3 colonnes fixes par tableau) —
  l'API le permet déjà (`POST /api/columns`), il ne manque que le bouton côté UI
- Pas de tests automatisés — à ajouter (Vitest côté client, Jest/Supertest côté serveur)
  si ce projet doit servir de base à autre chose qu'une démo

## Prochaines étapes suggérées

- [x] Ajouté au dossier `projects/` du portfolio principal, avec description et tags
- [x] Dépôt Git initialisé et poussé sur GitHub → https://github.com/valofils/taskflow
        (lié depuis la carte projet du portfolio)
- [ ] Déployer une version démo (ex: Render/Railway pour l'API + PostgreSQL, Vercel/Netlify
        pour le frontend) pour avoir un vrai lien "Voir le projet"
