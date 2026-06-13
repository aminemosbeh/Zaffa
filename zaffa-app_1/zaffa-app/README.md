# Zaffa — Marketplace de mariage (Tunisie)

> « Les autres plateformes aident à *trouver*. Zaffa aide à *décider, réserver et organiser*. »

Application full‑stack **réelle et exécutable** : backend API + base de données et frontend React **avec l'identité visuelle complète** (la même que la maquette `prototype.html`), en 4 espaces — public, couple, prestataire, admin.

## Démarrage en 2 commandes

Prérequis : **Node 18+** (aucune base externe — SQLite par défaut).

```bash
# à la racine
npm install                 # installe le runner
npm run setup               # installe api+web, crée la base SQLite et la remplit
npm run dev                 # lance l'API (:4000) ET le front (:5173) ensemble
```

Puis ouvrez **http://localhost:5173**.

### Comptes de démo (mot de passe : `password123`)
| Rôle | E‑mail |
|---|---|
| Couple | `sarra@example.com` |
| Prestataire | `vendor0@zaffa.tn` |
| Admin | `admin@zaffa.tn` |

## Ce qui fonctionne (de bout en bout)

**Public** — accueil animé (pétales + étoiles au curseur), catégories MVP/Phase 2, recherche avec **filtres** (catégorie, gouvernorat, budget, « disponible le »), **carte Leaflet géolocalisée**, tri intelligent. Fiche prestataire : galerie, services, **calendrier de disponibilité**, **réservation + acompte** (Flouci/D17/e‑Dinar), partage, avis.

**Couple** (protégé) — RDV & réservations, favoris, **budget** (répartition + suivi), **check‑list**, **compte à rebours** — le tout sauvegardé côté serveur.

**Prestataire** (protégé) — statistiques (leads, conversion, note), CRM des demandes, édition du **profil**, **galerie**, **agenda** (jours bloqués).

**Admin** (protégé) — KPIs business (couples, prestataires, GMV acomptes, leads…) et **modération/vérification**.

## Architecture

```
apps/
├─ api/   Node + Express + Prisma (SQLite→Postgres)
│  ├─ prisma/schema.prisma   # users, vendors, bookings, reviews, leads, wedding…
│  ├─ prisma/seed.js
│  └─ src/{server, db, middleware/auth, utils/{jwt,geo}, routes/*}
└─ web/   Vite + React + React Router
   └─ src/{lib/{api,auth,illustrations}, components/*, pages/{public,auth,couple,vendor,admin}}
```

## Qualité & sécurité (déjà en place)
- **Auth JWT + bcrypt + rôles** (couple/prestataire/admin) ; **mur de connexion** côté API et UI.
- **helmet**, **CORS**, **rate‑limiting** (global + auth), **validation zod**, logs **morgan**, gestion d'erreurs centralisée.
- **Avis vérifiés** (uniquement après réservation), **score de pertinence** (note + avis + réactivité + proximité + premium), filtre **disponibilité par date**.
- Toasts, états de chargement, favoris **optimistes**.

## Passer en production (Postgres)
```bash
npm run db:up            # PostgreSQL + Adminer (http://localhost:8080) via Docker
# apps/api/.env : DATABASE_URL="postgresql://zaffa:zaffa@localhost:5432/zaffa"
# schema.prisma : provider = "postgresql"
npm --prefix apps/api run prisma:migrate
```

## Roadmap (prochaines itérations)
1. **Paiement réel** Flouci / D17 / e‑Dinar (acompte + escrow + protection acheteur).
2. **Rappels** SMS (passerelle TN) / e‑mail la veille (file + cron) + **OTP** à l'inscription.
3. **Upload de photos** (S3/Cloudinary) au lieu d'URL.
4. **Outils jour J** : invités + RSVP, plan de table, site de mariage, cagnotte.
5. **Multilingue** ar (RTL) / fr / en, **mode sombre**, **assistant IA** de recherche.
6. **Comparateur** côte à côte, **packs** dynamiques, **diaspora** (paiement international, visio).
7. Tests (Vitest/Playwright), observabilité, déploiement.

---
`prototype.html` = maquette visuelle de référence · `Zaffa-blueprint.md` = stratégie produit & business.

## Fonctionnalités ajoutées (passe « pro »)
- **Paiement** : abstraction provider (`src/payments/provider.js`) + routes `/payments/checkout` & `/payments/webhook` (Flouci en mode sandbox).
- **Rappels automatiques** : worker cron (`src/workers/reminders.js`) → SMS/e-mail la veille. Test : `npm run worker:now`.
- **OTP téléphone** : `/otp/request` & `/otp/verify` (en dev, le code est renvoyé pour tester).
- **Notifications** pluggables (`src/utils/notify.js`).
- **Multilingue** fr / ar (RTL) / en avec sélecteur de langue (`src/lib/i18n.jsx`).
- **Sécurité** : Helmet, rate-limiting, validation Zod, gestion d'erreurs centralisée.
- **Tests** : Vitest + Supertest (`npm test` dans `apps/api`).
- **CI** : `.github/workflows/ci.yml` (tests API + build web).
- **Docker** : `docker compose up --build` (SQLite embarqué, zéro config).

## Lancer le worker de rappels
```bash
cd apps/api
npm run worker        # planifié (quotidien 09:00)
npm run worker:now    # exécution immédiate (test)
```

## Mettre le projet sur GitHub
```bash
cd zaffa-app
git init
git add .
git commit -m "Zaffa — fondation full-stack"
git branch -M main
# crée d'abord un dépôt vide sur github.com, puis :
git remote add origin https://github.com/<ton-compte>/zaffa.git
git push -u origin main
```
Le fichier `CLAUDE.md` fournit le contexte projet pour Claude Code.

## Encore ajouté
- **Assistant IA de recherche** : `/ai/search` (parseur en langage naturel, ex. « salle 300 personnes < 5000 DT près de Sousse ») + composant `AskAI` sur l'accueil. Branchable sur un LLM ensuite.
- **Upload de photos réel** : `/upload` (multer, 5 Mo, images) ; les prestataires uploadent depuis leur galerie.

## Laisser Claude modifier le code directement
Deux façons :
1. **Claude Code** (recommandé) — outil en ligne de commande / desktop. Installez‑le, ouvrez le dossier du projet, et Claude lit `CLAUDE.md`, modifie les fichiers, lance les tests et crée des commits/PR.
2. **Action GitHub `@claude`** — le fichier `.github/workflows/claude.yml` est inclus. Après l'avoir activé (secret `ANTHROPIC_API_KEY` dans Settings → Secrets → Actions, ou via `/install-github-app` dans Claude Code), il suffit de mentionner **@claude** dans une issue ou une pull request : Claude propose les changements dans une PR.
