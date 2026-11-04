import type { CaseDeGrille } from "../grid/types.tsx";
import { tournerFormeAncree } from "./config.ts";
import type { Tetromino, TetrominoPlace } from "./types.ts";
import type { Biome } from "../biomes/config.ts";

export interface ResultatScore {
  pointsPose: number;
  aretesIdentiques: number;
  pointsCouleurs: number;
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

  const formeCandidate = tournerFormeAncree(tetromino.type, rotation);

  const directions = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ] as const;

  let aretesIdentiques = 0;
  let nombreAretes = 0;

  // Mémoriser les couleurs ayant créé un contact identique.
  const biomesEnContact = new Set<Biome>();

  // Mémoriser les blocs qui ont déjà rapporté un point de contact.
  const cellulesEnContact = new Set<number>();

  // Comparer les blocs du nouveau tétromino avec les blocs voisins.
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

          biomesEnContact.add(biomeActuel);
          cellulesEnContact.add(index);
        }
      }
    }
  });

  // Compter les autres blocs ayant une couleur identique
  // à celle d'au moins un contact réussi.
  const pointsCouleurs = tetromino.biomes.filter(
    (biome, index) =>
      biomesEnContact.has(biome) &&
      !cellulesEnContact.has(index),
  ).length;

  const pointsPose = 1;

  // Bonus de 10 points si le tétromino est monochrome
  // et que tous ses contacts sont de la même couleur.
  const biomeUnique = tetromino.biomes.every(
    (biome) => biome === tetromino.biomes[0],
  );

  const bonusParfait =
    biomeUnique &&
      nombreAretes > 0 &&
      aretesIdentiques === nombreAretes
      ? 10
      : 0;

  const total =
    pointsPose +
    aretesIdentiques +
    pointsCouleurs +
    bonusParfait;

  return {
    pointsPose,
    aretesIdentiques,
    pointsCouleurs,
    nombreAretes,
    bonusParfait,
    total,
  };
}