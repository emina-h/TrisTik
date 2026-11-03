# TrisTik

TrisTik est une application web de placement de tétrominos sur une grille interactive. Chaque pièce est composée de quatre cellules colorées par des biomes générés aléatoirement. Une pièce fantôme montre son placement avant validation.

## Fonctionnalités

- Placer les sept formes classiques de tétrominos dans l’ordre de la file.
- Tourner la pièce active dans les deux sens et voir son aperçu sur la grille.
- Empêcher le chevauchement avec les pièces déjà placées.
- Générer entre un et quatre biomes distincts par pièce, répartis sur ses quatre cellules.
- Parcourir la grille avec les flèches du clavier ou en la faisant glisser, et consulter les coordonnées de la case survolée.
- Zoomer avec `Maj` + `↑`, dézoomer avec `Maj` + `↓`, puis réinitialiser la grille depuis le panneau.

## Contrôles

| Action                  | Contrôle                      |
| ----------------------- | ----------------------------- |
| Déplacer la vue         | Flèches ou glisser la grille  |
| Zoomer / dézoomer       | `Maj` + `↑` / `Maj` + `↓`     |
| Tourner la pièce active | `R` / `Maj` + `R`             |
| Placer la pièce         | Clic sur une case libre       |
| Réinitialiser la grille | Bouton « Tout réinitialiser » |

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

| Commande               | Description                                                    |
| ---------------------- | -------------------------------------------------------------- |
| `bun run dev`          | Démarre le serveur de développement avec rechargement à chaud. |
| `bun run build`        | Vérifie TypeScript et génère le site dans `dist/`.             |
| `bun run preview`      | Sert localement la dernière version générée.                   |
| `bun run lint`         | Analyse le code avec ESLint.                                   |
| `bun run test`         | Exécute les tests unitaires avec Vitest.                       |
| `bun run test:browser` | Exécute les tests navigateur avec Playwright.                  |

Pour installer Chromium avant la première exécution des tests navigateur :

```sh
bunx playwright install chromium
```

## Technologies

- React 19
- TypeScript
- Vite
- ESLint
- Vitest et Playwright

## Structure du projet

```text
TrisTik/
├── src/
│   ├── biomes/      # Palette et génération des biomes
│   ├── components/  # Grille, aperçu, panneau et pièces placées
│   ├── context/     # État partagé de la grille
│   ├── grid/        # Géométrie, caméra, configuration et styles
│   ├── hooks/       # Clavier, pointeur, caméra et dimensions
│   └── tetrominos/  # Formes, rotations et génération des pièces
├── Tests/e2e/       # Tests navigateur Playwright
├── test/            # Tests unitaires Vitest
├── index.html
└── package.json
```

## CI/CD

Le pipeline GitLab construit l’application et exécute le lint ainsi que les tests unitaires et navigateur selon la branche ou la merge request. Le site est déployé sur GitLab Pages depuis la branche par défaut.
