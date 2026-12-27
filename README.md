# Keep Score

Compteur de points pour jeux de société, cartes et sports. C'est une PWA : elle s'installe sur le téléphone et fonctionne sans réseau. Les parties sont enregistrées dans le navigateur (IndexedDB), sans compte ni serveur.

## Fonctions

- Jusqu'à 20 joueurs, une couleur chacun, ajout et retrait en cours de partie.
- Saisie par six boutons modifiables, ou saisie libre au pavé numérique.
- Les appuis séparés de moins de 2 secondes forment un seul coup. Chaque appui est enregistré immédiatement.
- Annulation du dernier coup et correction de tous les coups.
- Tri par score, graphique, historique, nouvelle partie avec les mêmes joueurs.
- Bouton d'installation dans l'historique (Chrome, Edge, et marche à suivre sur iPhone).
- Thème automatique, clair ou sombre. L'écran reste allumé pendant la partie.

## Commandes

```bash
pnpm install
pnpm dev        # développement, sans service worker
pnpm build      # production dans dist/
pnpm preview    # sert dist/ avec le service worker
pnpm lint
pnpm test       # tests unitaires (Vitest)
pnpm test:e2e   # tests de bout en bout (Playwright, sur le build de production)
```

Au premier lancement des tests de bout en bout : `pnpm exec playwright install chromium`.

## Déploiement

Publier `dist/` sur n'importe quel hébergement statique en HTTPS. Les URL sont relatives et les routes utilisent `#`, donc un sous-dossier convient et aucune règle de réécriture n'est nécessaire.

## Code

- `src/game.ts` : types et calculs, sans dépendance.
- `src/db.ts` : lecture et écriture des parties avec Dexie.
- `src/pages/` et `src/components/` : interface React.
- `src/styles.css` : tous les styles et les couleurs des deux thèmes.
