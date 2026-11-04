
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

  const nombrePiecesCompletees = places.filter((place) => {
    const formePlacee = tournerFormeAncree(place.type, place.rotation);
    const cellulesPlacees = new Map<string, Biome>();

    formePlacee.forEach((cellule, index) => {
      const colonne = place.origine.numeroColonne + cellule.colonne;
      const ligne = place.origine.numeroLigne + cellule.ligne;
      cellulesPlacees.set(
        `${colonne},${ligne}`,
        place.biomes[index] ?? "bleu",
      );
    });

    let toucheParCandidat = false;

    for (const [cle, biomeActuel] of cellulesPlacees) {
      const [colonne, ligne] = cle.split(",").map(Number);

      for (const [dx, dy] of directions) {
        const cleVoisine = `${colonne + dx},${ligne + dy}`;

        if (cellulesPlacees.has(cleVoisine)) {
          continue;
        }

        const biomeCandidat = candidat.get(cleVoisine);
        const biomeContact = biomeCandidat ?? occupation.get(cleVoisine);

        if (biomeCandidat !== undefined) {
          toucheParCandidat = true;
        }

        if (biomeContact === undefined || biomeContact !== biomeActuel) {
          return false;
        }
      }
    }

    return toucheParCandidat;
  }).length;

  const candidatEstComplete = [...candidat].every(([cle, biomeActuel]) => {
    const [colonne, ligne] = cle.split(",").map(Number);

    return directions.every(([dx, dy]) => {
      const cleVoisine = `${colonne + dx},${ligne + dy}`;

      if (candidat.has(cleVoisine)) {
        return true;
      }

      const biomeVoisin = occupation.get(cleVoisine);
      return biomeVoisin !== undefined && biomeVoisin === biomeActuel;
    });
  });

  const bonusParfait =
    (nombrePiecesCompletees + Number(candidatEstComplete)) * 10;

  // 1 point pour la pièce posée.
  const pointsPose = 1;

  // 1 point par contact, plus 1 point si les biomes sont identiques.
  const total = pointsPose + nombreAretes + aretesIdentiques + bonusParfait;

  return {
    pointsPose,
    aretesIdentiques,
    nombreAretes,
    bonusParfait,
    total,
  };
}
