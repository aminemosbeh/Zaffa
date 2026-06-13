# Contexte projet pour Claude Code

Tu travailles sur **Zaffa**, une marketplace de mariage tunisienne (couples ↔ prestataires).
Devise produit : « aider à *décider, réserver et organiser* », pas seulement à *trouver*.

## Architecture
- `apps/api` — Node + Express (ESM) + Prisma. SQLite par défaut (`provider` dans `prisma/schema.prisma`).
- `apps/web` — Vite + React + React Router. Design system dans `src/styles.css`, illustrations dans `src/lib/illustrations.jsx`.
- Rôles : `COUPLE`, `VENDOR`, `ADMIN`. Auth JWT (`Authorization: Bearer …`).

## Commandes
- API : `cd apps/api && npm run dev` (port 4000) · tests : `npm test` · rappels : `npm run worker:now`.
- Web : `cd apps/web && npm run dev` (port 5173).
- Tout : `npm run dev` à la racine (concurrently).
- Base : `npm run db:setup` (migrate + seed).

## Conventions
- Réponses API en JSON ; erreurs `{ error }`. Validation avec `zod`.
- Frontend : composants fonctionnels, hooks ; appels via `src/lib/api.js` ; pas de logique métier dans les pages.
- i18n : `src/lib/i18n.jsx` (fr/ar/en, RTL automatique). Ajoute les clés dans `DICT`.
- Garde les **avis vérifiés** (après réservation), le **mur de connexion** (`Protected`, `requireAuth`) et le **tri intelligent** (`utils/geo.js`).

## À faire en priorité (roadmap)
1. Brancher un vrai provider de paiement dans `apps/api/src/payments/provider.js` (Flouci/D17) + webhook signé.
2. Brancher SMS/e-mail réels dans `apps/api/src/utils/notify.js`.
3. Upload de photos (S3/Cloudinary) au lieu d'URLs.
4. Étendre l'i18n à toutes les pages.
5. Assistant IA de recherche.

Quand tu modifies une route API, mets à jour `apps/web/src/lib/api.js` en conséquence.
