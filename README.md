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

## Démo en ligne

- Frontend : https://client-pi-eight-60.vercel.app
- API : https://server-six-opal-15.vercel.app/api/health

Déployé sur Neon + Vercel (voir ci-dessous), testé de bout en bout : inscription,
JWT, création/déplacement de tâches, persistance en base.

### Pièges rencontrés au déploiement (pour un futur redéploiement)

- **Root Directory** : sur chaque projet Vercel (`server` et `client`), ce réglage
  est sous **Settings → Build and Deployment**, pas sous **Settings → General**.
  S'il reste sur `./` (racine du dépôt) au lieu de `server`/`client`, Vercel ne
  trouve ni le `package.json` ni le dossier `api/` → 404 sur toutes les routes,
  y compris `/api/health`. Toujours vérifier ce réglage en premier en cas de 404
  généralisé.
- **`VITE_API_URL` doit être de type "Config", pas "Secret"** dans les variables
  d'environnement Vercel — une variable avec le préfixe `VITE_` est injectée en
  clair dans le bundle JS public (c'est le principe de Vite), donc Vercel refuse le
  type "Secret" pour elle. Une fois une variable enregistrée en "Secret", elle ne
  peut plus être convertie en "Config" (les secrets sont write-only) — il faut la
  supprimer et la recréer avec le bon type dès la création.
- Une modification de variable d'environnement ne s'applique qu'au **prochain
  déploiement** — toujours faire **Deployments → ⋯ → Redeploy** après un changement.

## Déployer une démo en ligne (guide pas-à-pas)

Deux options selon si tu préfères éviter de renseigner une carte bancaire.

### Option A (recommandée, aucune CB) — Neon + Vercel

Un seul compte **Vercel** (frontend + backend en fonctions serverless) et un compte
**Neon** (PostgreSQL gratuit et permanent, sans carte bancaire, ne expire jamais).

#### 1. Base de données — Neon

1. Crée un compte sur [neon.tech](https://neon.tech) en te connectant avec GitHub.
2. **Create a project** → nomme-le `taskflow` (région au choix, Europe si tu veux
   la latence la plus basse depuis Madagascar/France).
3. Sur la page du projet, section **Connection string**, choisis la variante
   **Pooled connection** (hôte contenant `-pooler` — recommandée pour un usage
   serverless comme Vercel) et copie l'URL complète
   (`postgresql://user:password@ep-xxxx-pooler.../taskflow?sslmode=require`).

#### 2. Backend — Vercel (fonction serverless)

1. Crée un compte sur [vercel.com](https://vercel.com) en te connectant avec GitHub.
2. **Add New...** → **Project** → importe `valofils/taskflow`.
3. **Root Directory** : `server`.
4. **Environment Variables** :
   - `DATABASE_URL` = la pooled connection string Neon copiée à l'étape précédente
   - `JWT_SECRET` = une chaîne aléatoire longue (ex. générée avec
     `openssl rand -hex 32`)
   - `JWT_EXPIRES_IN` = `7d`
   - `CORS_ORIGIN` = laisse `http://localhost:5173` pour l'instant, à corriger à
     l'étape 4
5. **Deploy**. Note l'URL obtenue, du type `https://taskflow-api.vercel.app`.
6. Vérifie : `https://taskflow-api.vercel.app/api/health` doit répondre
   `{"status":"ok"}`.

#### 3. Frontend — Vercel (deuxième projet)

1. **Add New...** → **Project** → importe à nouveau `valofils/taskflow` (un projet
   Vercel = un dossier racine, donc il en faut un deuxième pour le frontend).
2. **Root Directory** : `client`.
3. **Environment Variables** : `VITE_API_URL` = `https://taskflow-api.vercel.app/api`
   (l'URL notée à l'étape précédente, avec `/api` à la fin).
4. **Deploy**. Note l'URL, du type `https://taskflow.vercel.app`.

#### 4. Reconnecter le backend au frontend (CORS)

1. Retourne sur le projet backend Vercel → **Settings** → **Environment Variables**.
2. Modifie `CORS_ORIGIN` avec l'URL frontend exacte (sans `/` final), ex :
   `https://taskflow.vercel.app`.
3. **Deployments** → menu **⋯** sur le dernier déploiement → **Redeploy** (les
   variables d'environnement ne s'appliquent qu'au prochain déploiement).

> Les fonctions serverless Vercel s'endorment aussi entre les requêtes — la première
> requête après une pause peut prendre quelques secondes. Le plan gratuit Neon met la
> base en pause après 5 minutes d'inactivité (même principe, redémarre automatiquement
> à la requête suivante).

### Option B — Render + Vercel (peut demander une carte selon les comptes)

Le dépôt inclut aussi un [`render.yaml`](render.yaml) si tu préfères héberger le
backend classique (serveur Node persistant, pas de cold start serverless) sur Render :
**New +** → **Blueprint** → connecte `valofils/taskflow` → choisis **Free** pour le
service et la base → **Apply**. Le reste de la configuration (variables
d'environnement, CORS) suit le même principe que l'option A. Certains comptes Render
demandent une carte bancaire pour valider l'inscription, même sur le plan gratuit —
d'où l'option A par défaut.

### Mettre à jour le portfolio

Une fois l'URL frontend obtenue, mets à jour le lien "Voir le projet →" de la carte
TaskFlow dans le portfolio (`index.html`, section `#projects`).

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
