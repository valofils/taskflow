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

- [ ] Ajouter cette application au dossier `projects/` du portfolio principal
        (nom, description, lien démo et lien vers le code source)
- [ ] Initialiser un dépôt Git (`git init`) et pousser sur GitHub pour avoir un vrai lien
        "Code source" dans le portfolio
- [ ] Déployer une version démo (ex: Render/Railway pour l'API + PostgreSQL, Vercel/Netlify
        pour le frontend) pour avoir un vrai lien "Voir le projet"
