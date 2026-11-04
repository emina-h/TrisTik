import type { CaseDeGrille } from "../grid/types.tsx";
import { tournerFormeAncree } from "./config.ts";
import type { Tetromino, TetrominoPlace } from "./types.ts";
import type { Biome } from "../biomes/config.ts";

export interface ResultatScore {
  pointsPose: number;
  aretesIdentiques: number;
  nombreAretes: number;
  bonusParfait: number;
  total: number;
}

export function calculerScorePlacement(
  tetromino: Tetromino,
  rotation: number,
  origine: CaseDeGrille,
  places: TetrominoPlace[],
): ResultatScore {
  const occupation = new Map<string, Biome>();

  // Enregistrer les blocs déjà placés.
  for (const place of places) {
    const forme = tournerFormeAncree(place.type, place.rotation);

    forme.forEach((cellule, index) => {
      const colonne = place.origine.numeroColonne + cellule.colonne;
      const ligne = place.origine.numeroLigne + cellule.ligne;

      occupation.set(
        `${colonne},${ligne}`,
        place.biomes[index] ?? "bleu",
      );
    });
  }

  const formeCandidate = tournerFormeAncree(
    tetromino.type,
    rotation,
  );

  const directions = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ] as const;

  let aretesIdentiques = 0;
  let nombreAretes = 0;

  // Comparer chaque bloc avec ses voisins déjà placés.
  formeCandidate.forEach((cellule, index) => {
    const colonne = origine.numeroColonne + cellule.colonne;
    const ligne = origine.numeroLigne + cellule.ligne;

    const biomeActuel = tetromino.biomes[index] ?? "bleu";

    for (const [dx, dy] of directions) {
      const voisin = `${colonne + dx},${ligne + dy}`;
      const biomeVoisin = occupation.get(voisin);

      if (biomeVoisin !== undefined) {
        nombreAretes++;

        if (biomeActuel === biomeVoisin) {
          aretesIdentiques++;
        }
      }
    }
  });

  // 1 point pour la pièce posée.
  const pointsPose = 1;

  // 1 point par contact entre deux blocs de même biome.
  const pointsContacts = aretesIdentiques;

  // 10 points supplémentaires si tous les contacts sont identiques.
  const bonusParfait =
    nombreAretes > 0 && aretesIdentiques === nombreAretes
      ? 10
      : 0;

  const total =
    pointsPose + pointsContacts + bonusParfait;

  return {
    pointsPose,
    aretesIdentiques,
    nombreAretes,
    bonusParfait,
    total,
  };
}