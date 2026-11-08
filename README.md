# TrisTik

TrisTik est une application web de placement de tétrominos sur une grille interactive. Chaque pièce est composée de quatre cellules colorées par des biomes. La grille affiche un aperçu fantôme du placement et indique les positions valides.

## Fonctionnalités

- Placer les sept formes classiques de tétrominos dans l'ordre de la file et tourner la pièce active dans les deux sens.
- Voir les placements valides, l'aperçu sous le curseur et les pièces déjà posées, sans chevauchement.
- Attribuer aux cellules des biomes générés aléatoirement, entre un et quatre biomes distincts par pièce.
- Calculer le score de pose, les contacts de même biome et le bonus de placement parfait.
- Former des régions avec les cellules noires et afficher les routes calculées entre elles; les cases distinctes traversées contribuent au score.
- Exporter une partie en JSON, choisir un nom d'export, puis importer un fichier JSON en le sélectionnant ou en le déposant dans le panneau.
- Parcourir la grille avec les flèches ou en la faisant glisser, consulter les coordonnées de la case survolée et zoomer/dézoomer.

## Contrôles

| Action                  | Contrôle                                   |
| ----------------------- | ------------------------------------------ |
| Déplacer la vue         | Flèches ou glisser la grille               |
| Zoomer / dézoomer       | `Maj` + `↑` / `Maj` + `↓`                  |
| Tourner la pièce active | `R` / `Maj` + `R`                          |
| Placer la pièce         | Clic sur une position valide de la grille  |
| Exporter ou importer    | Boutons du panneau; import aussi par dépôt |
| Réinitialiser la partie | Bouton « Tout réinitialiser »              |

## Prérequis

- [Bun](https://bun.sh/)

## Installation et démarrage

```sh
cd TrisTik
bun install --frozen-lockfile
bun run dev
```

Vite indique l’adresse locale à ouvrir dans le navigateur.

## Scripts

À lancer depuis le dossier `TrisTik/` :

| Commande                  | Description                                                                      |
| ------------------------- | -------------------------------------------------------------------------------- |
| `bun run dev`             | Démarre le serveur de développement avec rechargement à chaud.                   |
| `bun run build`           | Vérifie TypeScript et génère le site dans `dist/`.                               |
| `bun run preview`         | Sert localement la dernière version générée.                                     |
| `bun run lint`            | Analyse le code avec ESLint.                                                     |
| `bun run test`            | Exécute les tests unitaires avec Vitest.                                         |
| `bun run test --coverage` | Exécute les tests unitaires et génère le rapport de couverture dans `coverage/`. |
| `bun run test:browser`    | Exécute les tests navigateur avec Playwright.                                    |

Pour installer Chromium, Firefox et WebKit avant la première exécution des tests navigateur :

```sh
bunx playwright install
```

## Technologies

- React 19
- TypeScript
- Vite
- ESLint
- Vitest et Playwright

## Structure du projet

```text
.
├── .editorconfig
├── .gitignore
├── .gitlab-ci.yml
├── README.md
├── TrisTik/
│   ├── src/
│   │   ├── biomes/      # Palette et génération des biomes
│   │   ├── components/  # Grille, panneau, score, routes et aperçus
│   │   ├── context/     # État partagé de la grille
│   │   ├── grid/        # Géométrie, caméra, configuration et styles
│   │   ├── hooks/       # Clavier, pointeur, caméra et dimensions
│   │   ├── routes/      # Calcul des routes
│   │   └── tetrominos/  # Formes, rotations, placement et score
│   ├── tests/
│   │   ├── e2e/         # Tests navigateur Playwright
│   │   └── unit/        # Tests unitaires Vitest
│   ├── index.html
│   ├── package.json
│   ├── playwright.config.ts
│   └── vitest.config.ts
├── TrisTikRapport.pdf
└── saves/               # Exemples de sauvegardes JSON
```

Les dossiers générés, comme `node_modules/`, `dist/`, `coverage/` et `test-results/`, ne sont pas représentés.

## CI/CD

Le pipeline GitLab construit l'application et exécute ESLint ainsi que les tests unitaires Vitest. Les tests navigateur Playwright sont lancés sur `dev` et `main`, ainsi que sur les merge requests vers ces branches. Le site est déployé sur GitLab Pages depuis la branche par défaut `main`.
