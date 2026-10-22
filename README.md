# TrisTik

TrisTik est une grille interactive navigable au clavier ou à la souris. Elle permet de parcourir les cases, de zoomer et de repérer une case à partir de ses coordonnées.

## Fonctionnalités

- Déplacer la vue avec les flèches du clavier ou en faisant glisser la grille.
- Zoomer avec `Maj` + `↑` et dézoomer avec `Maj` + `↓`.
- Consulter les coordonnées de la case survolée.
- Adapter la grille aux dimensions de la fenêtre.

## Prérequis

- [Bun](https://bun.sh/)
- Git

## Installation et démarrage

```sh
cd TrisTik
bun install --frozen-lockfile
bun run dev
```

Vite indique l’adresse locale à ouvrir dans le navigateur.

## Scripts

À lancer depuis le dossier `TrisTik/` :

| Commande          | Description                                                    |
| ----------------- | -------------------------------------------------------------- |
| `bun run dev`     | Démarre le serveur de développement avec rechargement à chaud. |
| `bun run build`   | Vérifie TypeScript et génère le site dans `dist/`.             |
| `bun run preview` | Sert localement la dernière version générée.                   |
| `bun run lint`    | Analyse le code avec ESLint.                                   |

## Technologies

- React 19
- TypeScript
- Vite
- ESLint

## Structure du projet

```text
TrisTik/
├── src/
│   ├── components/  # Grille et libellés
│   ├── context/     # État partagé de la grille
│   ├── grid/        # Géométrie, caméra, configuration et styles
│   └── hooks/       # Clavier, pointeur et dimensions
├── index.html
└── package.json
```

## CI/CD

Le pipeline GitLab exécute le lint sur les branches et déploie le site sur GitLab Pages depuis la branche par défaut.
