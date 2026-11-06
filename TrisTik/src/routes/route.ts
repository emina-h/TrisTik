import type { Biome } from "../biomes/config.ts";
import { tournerFormeAncree } from "../tetrominos/config.ts";
import type { TetrominoPlace } from "../tetrominos/types.ts";

/** Nombre minimal de carrés noirs connectés pour former une région. */
export const TAILLE_MINIMALE_REGION = 5;

/** Marge (en cases) autour de la zone occupée où une route peut passer. */
const MARGE_RECHERCHE = 2;

const DIRECTIONS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

export interface CelluleBiome {
  colonne: number;
  ligne: number;
  biome: Biome;
}

export interface PositionCase {
  colonne: number;
  ligne: number;
}

export interface RegionNoire {
  indice: number;
  cases: PositionCase[];
}

export interface Route {
  /** Indices des deux régions reliées (de < vers). */
  de: number;
  vers: number;
  /** Cases traversées, sans les cases des deux régions. */
  cases: PositionCase[];
  /** Tracé complet (pour l'affichage) : région, cases traversées, région. */
  trace: PositionCase[];
}

export interface ResultatRoutes {
  regions: RegionNoire[];
  routes: Route[];
  /** Nombre de cases distinctes traversées par au moins une route. */
  scoreRoutes: number;
}

function cle(colonne: number, ligne: number): string {
  return `${colonne},${ligne}`;
}

/** Transforme les tétrominos placés en liste de cellules avec leur biome. */
export function cellulesDepuisPieces(
  places: TetrominoPlace[],
): CelluleBiome[] {
  const cellules: CelluleBiome[] = [];

  for (const place of places) {
    tournerFormeAncree(place.type, place.rotation).forEach(
      (cellule, index) => {
        cellules.push({
          colonne: place.origine.numeroColonne + cellule.colonne,
          ligne: place.origine.numeroLigne + cellule.ligne,
          biome: place.biomes[index] ?? "bleu",
        });
      },
    );
  }

  return cellules;
}

/**
 * Régions noires : groupes d'au moins 5 cases noires reliées par un côté
 * (les diagonales ne comptent pas).
 */
export function trouverRegionsNoires(
  cellules: CelluleBiome[],
): RegionNoire[] {
  const noires = new Set<string>();

  for (const cellule of cellules) {
    if (cellule.biome === "noir") {
      noires.add(cle(cellule.colonne, cellule.ligne));
    }
  }

  const visitees = new Set<string>();
  const regions: RegionNoire[] = [];

  for (const depart of noires) {
    if (visitees.has(depart)) {
      continue;
    }

    const composante: PositionCase[] = [];
    const pile = [depart];
    visitees.add(depart);

    while (pile.length > 0) {
      const courante = pile.pop()!;
      const [colonne, ligne] = courante.split(",").map(Number);

      composante.push({ colonne, ligne });

      for (const [dx, dy] of DIRECTIONS) {
        const voisine = cle(colonne + dx, ligne + dy);

        if (noires.has(voisine) && !visitees.has(voisine)) {
          visitees.add(voisine);
          pile.push(voisine);
        }
      }
    }

    if (composante.length >= TAILLE_MINIMALE_REGION) {
      composante.sort(
        (a, b) => a.ligne - b.ligne || a.colonne - b.colonne,
      );
      regions.push({ indice: regions.length, cases: composante });
    }
  }

  // Ordre stable : selon la première case (ligne puis colonne).
  regions.sort(
    (a, b) =>
      a.cases[0].ligne - b.cases[0].ligne ||
      a.cases[0].colonne - b.cases[0].colonne,
  );
  regions.forEach((region, indice) => {
    region.indice = indice;
  });

  return regions;
}

interface LiaisonCandidate {
  de: number;
  vers: number;
  trace: PositionCase[];
}

/**
 * Parcours en largeur depuis une région : plus court chemin vers chaque
 * autre région atteignable.
 * - jamais de case rouge ou bleue ;
 * - jamais à travers une autre région noire.
 */
function plusCourtsCheminsDepuis(
  region: RegionNoire,
  regionParCase: Map<string, number>,
  biomes: Map<string, Biome>,
  limites: { minC: number; maxC: number; minL: number; maxL: number },
): LiaisonCandidate[] {
  const parent = new Map<string, string | null>();
  const file: PositionCase[] = [];

  for (const c of region.cases) {
    parent.set(cle(c.colonne, c.ligne), null);
    file.push(c);
  }

  const trouvees = new Map<number, LiaisonCandidate>();

  for (let tete = 0; tete < file.length; tete++) {
    const courante = file[tete];
    const cleCourante = cle(courante.colonne, courante.ligne);

    for (const [dx, dy] of DIRECTIONS) {
      const colonne = courante.colonne + dx;
      const ligne = courante.ligne + dy;
      const cleVoisine = cle(colonne, ligne);

      if (
        colonne < limites.minC || colonne > limites.maxC ||
        ligne < limites.minL || ligne > limites.maxL ||
        parent.has(cleVoisine)
      ) {
        continue;
      }

      const biome = biomes.get(cleVoisine);

      if (biome === "rouge" || biome === "bleu") {
        continue;
      }

      const autreRegion = regionParCase.get(cleVoisine);

      if (autreRegion !== undefined) {
        // Région atteinte : le premier chemin trouvé est le plus court.
        if (!trouvees.has(autreRegion)) {
          const trace: PositionCase[] = [{ colonne, ligne }];
          let suivante: string | null = cleCourante;

          while (suivante !== null) {
            const [c, l] = suivante.split(",").map(Number);
            trace.push({ colonne: c, ligne: l });
            suivante = parent.get(suivante) ?? null;
          }

          trace.reverse();
          trouvees.set(autreRegion, {
            de: region.indice,
            vers: autreRegion,
            trace,
          });
        }

        // Une route ne passe pas à travers une autre région.
        continue;
      }

      parent.set(cleVoisine, cleCourante);
      file.push({ colonne, ligne });
    }
  }

  return [...trouvees.values()];
}

/** Union-find minimal pour la sélection des routes. */
function creerEnsembles(taille: number) {
  const racine = Array.from({ length: taille }, (_, i) => i);

  const trouver = (x: number): number => {
    while (racine[x] !== x) {
      racine[x] = racine[racine[x]];
      x = racine[x];
    }
    return x;
  };

  return {
    unir: (a: number, b: number): boolean => {
      const ra = trouver(a);
      const rb = trouver(b);

      if (ra === rb) {
        return false;
      }

      racine[ra] = rb;
      return true;
    },
  };
}

/**
 * Calcule les routes entre les régions noires.
 *
 * 1. Chaque paire de régions reçoit son plus court chemin possible
 *    (sans rouge, sans bleu, sans traverser une autre région noire).
 * 2. On garde les liaisons les plus courtes d'abord et on ignore toute
 *    liaison qui relierait deux régions déjà reliées entre elles :
 *    si A-B et B-C existent, A-C n'est jamais créée.
 */
export function calculerRoutes(
  cellules: CelluleBiome[],
): ResultatRoutes {
  const regions = trouverRegionsNoires(cellules);

  if (regions.length < 2) {
    return { regions, routes: [], scoreRoutes: 0 };
  }

  const biomes = new Map<string, Biome>();
  let minC = Infinity;
  let maxC = -Infinity;
  let minL = Infinity;
  let maxL = -Infinity;

  for (const cellule of cellules) {
    biomes.set(cle(cellule.colonne, cellule.ligne), cellule.biome);
    minC = Math.min(minC, cellule.colonne);
    maxC = Math.max(maxC, cellule.colonne);
    minL = Math.min(minL, cellule.ligne);
    maxL = Math.max(maxL, cellule.ligne);
  }

  const limites = {
    minC: minC - MARGE_RECHERCHE,
    maxC: maxC + MARGE_RECHERCHE,
    minL: minL - MARGE_RECHERCHE,
    maxL: maxL + MARGE_RECHERCHE,
  };

  const regionParCase = new Map<string, number>();

  for (const region of regions) {
    for (const c of region.cases) {
      regionParCase.set(cle(c.colonne, c.ligne), region.indice);
    }
  }

  // Une seule liaison par paire (la plus courte des deux sens).
  const meilleures = new Map<string, LiaisonCandidate>();

  for (const region of regions) {
    for (const liaison of plusCourtsCheminsDepuis(
      region,
      regionParCase,
      biomes,
      limites,
    )) {
      const a = Math.min(liaison.de, liaison.vers);
      const b = Math.max(liaison.de, liaison.vers);
      const paire = `${a}-${b}`;
      const existante = meilleures.get(paire);

      if (!existante || liaison.trace.length < existante.trace.length) {
        meilleures.set(paire, liaison);
      }
    }
  }

  const liaisons = [...meilleures.values()].sort(
    (x, y) =>
      x.trace.length - y.trace.length ||
      Math.min(x.de, x.vers) - Math.min(y.de, y.vers) ||
      Math.max(x.de, x.vers) - Math.max(y.de, y.vers),
  );

  const ensembles = creerEnsembles(regions.length);
  const routes: Route[] = [];

  for (const liaison of liaisons) {
    if (!ensembles.unir(liaison.de, liaison.vers)) {
      // Déjà reliées (directement ou via une autre région).
      continue;
    }

    const trace =
      liaison.de < liaison.vers
        ? liaison.trace
        : [...liaison.trace].reverse();

    routes.push({
      de: Math.min(liaison.de, liaison.vers),
      vers: Math.max(liaison.de, liaison.vers),
      cases: trace.slice(1, -1),
      trace,
    });
  }

  // +1 point par case traversée (une case partagée compte une fois).
  const casesTraversees = new Set<string>();

  for (const route of routes) {
    for (const c of route.cases) {
      casesTraversees.add(cle(c.colonne, c.ligne));
    }
  }

  return { regions, routes, scoreRoutes: casesTraversees.size };
}

export function calculerRoutesDepuisPieces(
  places: TetrominoPlace[],
): ResultatRoutes {
  return calculerRoutes(cellulesDepuisPieces(places));
}