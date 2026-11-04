
import type { CaseDeGrille } from "../grid/types.tsx";
import type { Biome } from "../biomes/config.ts";
import { tournerFormeAncree } from "./config.ts";
import type {
  Tetromino,
  TetrominoPlace,
  CelluleTetromino,
} from "./types.ts";

export interface PlacementCandidat {
  origine: CaseDeGrille;
  cellules: CelluleTetromino[];
}

const DIRECTIONS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

function creerCle(colonne: number, ligne: number): string {
  return `${colonne},${ligne}`;
}

/**
 * Construit une représentation des cellules déjà placées.
 * Chaque position conserve son biome.
 */
function construireOccupation(
  places: TetrominoPlace[],
): Map<string, Biome> {
  const occupation = new Map<string, Biome>();

  for (const place of places) {
    const cellules = tournerFormeAncree(
      place.type,
      place.rotation,
    );

    cellules.forEach((cellule, index) => {
      const colonne =
        place.origine.numeroColonne + cellule.colonne;

      const ligne =
        place.origine.numeroLigne + cellule.ligne;

      occupation.set(
        creerCle(colonne, ligne),
        place.biomes[index] ?? "bleu",
      );
    });
  }

  return occupation;
}

/**
 * Vérifie si un tétromino peut être placé.
 *
 * Règles :
 * - Les quatre cellules doivent être libres.
 * - Le premier tétromino peut être placé librement.
 * - Les suivants doivent toucher une pièce existante.
 * - Les diagonales ne comptent pas.
 * - Un biome non bleu ne peut pas toucher un biome bleu.
 *
 * Les contacts entre les cellules d'un même tétromino
 * ne sont pas contrôlés par la règle du bleu.
 */

export function verifierPlacement(
  tetromino: Tetromino,
  rotation: number,
  origine: CaseDeGrille,
  places: TetrominoPlace[],
): boolean {
  const cellules = tournerFormeAncree(
    tetromino.type,
    rotation,
  );

  const occupation = construireOccupation(places);
  const candidat = new Map<string, Biome>();

  // Construire les quatre cellules du nouveau tétromino.
  cellules.forEach((cellule, index) => {
    const colonne =
      origine.numeroColonne + cellule.colonne;

    const ligne =
      origine.numeroLigne + cellule.ligne;

    const cle = creerCle(colonne, ligne);

    candidat.set(
      cle,
      tetromino.biomes[index] ?? "bleu",
    );
  });

  // Interdire tout chevauchement.
  for (const cle of candidat.keys()) {
    if (occupation.has(cle)) {
      return false;
    }
  }

  // Premier tétromino : placement libre.
  if (places.length === 0) {
    return true;
  }

  let toucheUnTetromino = false;

  // Vérifier les quatre côtés de chaque cellule candidate.
  for (const [cle, biome] of candidat) {
    const [colonne, ligne] = cle.split(",").map(Number);

    for (const [dx, dy] of DIRECTIONS) {
      const cleVoisine = creerCle(
        colonne + dx,
        ligne + dy,
      );

      const biomeExistant = occupation.get(cleVoisine);

      if (biomeExistant === undefined) {
        continue;
      }

      // Un nouveau bloc non bleu ne peut pas toucher
      // un bloc bleu déjà placé.
      if (
        biome !== "bleu" &&
        biomeExistant === "bleu"
      ) {
        return false;
      }

      // Au moins un contact avec une pièce existante.
      toucheUnTetromino = true;
    }
  }

  return toucheUnTetromino;
}


/**
 * Recherche toutes les positions valides pour une rotation.
 */
export function trouverPlacementsValides(
  tetromino: Tetromino,
  rotation: number,
  places: TetrominoPlace[],
): PlacementCandidat[] {
  if (places.length === 0) {
    return [];
  }

  const cellules = tournerFormeAncree(
    tetromino.type,
    rotation,
  );

  const occupation = construireOccupation(places);

  const origines = new Map<string, CaseDeGrille>();

  // Recherche des cellules libres situées autour des pièces.
  for (const cle of occupation.keys()) {
    const [colonneOccupee, ligneOccupee] =
      cle.split(",").map(Number);

    for (const [dx, dy] of DIRECTIONS) {
      const colonneVoisine = colonneOccupee + dx;
      const ligneVoisine = ligneOccupee + dy;

      // Chaque cellule de la nouvelle pièce peut correspondre
      // à cette position de contact.
      for (const cellule of cellules) {
        const origine: CaseDeGrille = {
          numeroColonne: colonneVoisine - cellule.colonne,
          numeroLigne: ligneVoisine - cellule.ligne,
        };

        const cleOrigine = creerCle(
          origine.numeroColonne,
          origine.numeroLigne,
        );

        origines.set(cleOrigine, origine);
      }
    }
  }

  const resultats: PlacementCandidat[] = [];

  for (const origine of origines.values()) {
    if (
      verifierPlacement(
        tetromino,
        rotation,
        origine,
        places,
      )
    ) {
      resultats.push({
        origine,
        cellules,
      });
    }
  }

  return resultats;
}

/**
 * Vérifie si le tétromino actuel possède au moins
 * un placement valide dans l'une de ses quatre rotations.
 */
export function existeUnPlacementPossible(
  tetromino: Tetromino,
  places: TetrominoPlace[],
): boolean {
  // Le premier tétromino est toujours plaçable.
  if (places.length === 0) {
    return true;
  }

  for (let rotation = 0; rotation < 4; rotation++) {
    const candidats = trouverPlacementsValides(
      tetromino,
      rotation,
      places,
    );

    if (candidats.length > 0) {
      return true;
    }
  }

  return false;
}

export function trouverCasesReserveesBleues(
  places: TetrominoPlace[],
): Set<string> {
  for (const place of places) {
    const cellules = tournerFormeAncree(
      place.type,
      place.rotation,
    );

    for (let index = 0; index < place.biomes.length; index++) {
      if (place.biomes[index] !== "bleu") {
        continue;
      }

      const celluleBleue = cellules[index];

      const colonne =
        place.origine.numeroColonne + celluleBleue.colonne;

      const ligne =
        place.origine.numeroLigne + celluleBleue.ligne;

      const casesReservees = new Set<string>();

      for (const [dx, dy] of DIRECTIONS) {
        casesReservees.add(
          creerCle(colonne + dx, ligne + dy),
        );
      }

      return casesReservees;
    }
  }

  return new Set<string>();
}