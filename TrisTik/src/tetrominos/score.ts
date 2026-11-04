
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

  // Construire les cellules de la pièce candidate.
  const candidat = new Map<string, Biome>();

  formeCandidate.forEach((cellule, index) => {
    const colonne = origine.numeroColonne + cellule.colonne;
    const ligne = origine.numeroLigne + cellule.ligne;

    candidat.set(
      `${colonne},${ligne}`,
      tetromino.biomes[index] ?? "bleu",
    );
  });

  // Comparer les contacts avec les pièces déjà placées.
  for (const [cle, biomeActuel] of candidat) {
    const [colonne, ligne] = cle.split(",").map(Number);

    for (const [dx, dy] of directions) {
      const cleVoisine = `${colonne + dx},${ligne + dy}`;
      const biomeVoisin = occupation.get(cleVoisine);

      if (biomeVoisin !== undefined) {
        nombreAretes++;

        if (biomeActuel === biomeVoisin) {
          aretesIdentiques++;
        }
      }
    }
  }

  // Vérifier si tous les côtés extérieurs de la pièce
  // sont entourés par des blocs du même biome.
  let nombreCotesExterieurs = 0;
  let nombreCotesCorrespondants = 0;

  for (const [cle, biomeActuel] of candidat) {
    const [colonne, ligne] = cle.split(",").map(Number);

    for (const [dx, dy] of directions) {
      const cleVoisine = `${colonne + dx},${ligne + dy}`;

      // Ignorer les contacts internes au nouveau tétrimino.
      if (candidat.has(cleVoisine)) {
        continue;
      }

      nombreCotesExterieurs++;

      const biomeVoisin = occupation.get(cleVoisine);

      if (biomeVoisin === biomeActuel) {
        nombreCotesCorrespondants++;
      }
    }
  }

  const bonusParfait =
    nombreCotesExterieurs > 0 &&
      nombreCotesCorrespondants === nombreCotesExterieurs
      ? 10
      : 0;

  // 1 point pour la pièce posée.
  const pointsPose = 1;

  // 1 point par contact entre deux blocs de même biome.
  const total = pointsPose + aretesIdentiques + bonusParfait;

  return {
    pointsPose,
    aretesIdentiques,
    nombreAretes,
    bonusParfait,
    total,
  };
}
