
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

interface BlocOccupe {
  biome: Biome;
  id: string;
}

interface CelluleAvecBiome {
  colonne: number;
  ligne: number;
  biome: Biome;
}

const directions = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

/**
 * Vérifie si le contour complet d'une pièce est fermé.
 * Chaque cellule extérieure est examinée une seule fois.
 */
function verifierContourFerme(
  forme: CelluleAvecBiome[],
  occupation: Map<string, BlocOccupe>,
  idCentral: string,
  candidat: Map<string, Biome>,
): boolean {
  const cellulesCentrales = new Set(
    forme.map(
      (cellule) => `${cellule.colonne},${cellule.ligne}`,
    ),
  );

  // Associer chaque cellule extérieure aux biomes
  // des cellules centrales qu'elle touche.
  const contour = new Map<string, Set<Biome>>();

  for (const cellule of forme) {
    for (const [dx, dy] of directions) {
      const colonne = cellule.colonne + dx;
      const ligne = cellule.ligne + dy;
      const cle = `${colonne},${ligne}`;

      // Ignorer les contacts internes à la pièce centrale.
      if (cellulesCentrales.has(cle)) {
        continue;
      }

      if (!contour.has(cle)) {
        contour.set(cle, new Set<Biome>());
      }

      contour.get(cle)!.add(cellule.biome);
    }
  }

  if (contour.size === 0) {
    return false;
  }


  // Vérifier chaque cellule extérieure unique.
  for (const [cle, biomesAttendus] of contour) {
    const voisinExistant = occupation.get(cle);
    const voisinNouveau = candidat.get(cle);

    let biomeVoisin: Biome | undefined;

    if (
      voisinExistant !== undefined &&
      voisinExistant.id !== idCentral
    ) {
      biomeVoisin = voisinExistant.biome;
    } else if (voisinNouveau !== undefined) {
      biomeVoisin = voisinNouveau;
    }

    // Une cellule extérieure doit être occupée.
    if (biomeVoisin === undefined) {
      return false;
    }

    // Son biome doit correspondre à au moins une
    // des cellules centrales qu'elle touche.
    if (!biomesAttendus.has(biomeVoisin)) {
      return false;
    }
  }

  return true;
}

export function calculerScorePlacement(
  tetromino: Tetromino,
  rotation: number,
  origine: CaseDeGrille,
  places: TetrominoPlace[],
): ResultatScore {
  const occupation = new Map<string, BlocOccupe>();

  // Enregistrer toutes les cellules déjà placées.
  for (const place of places) {
    const forme = tournerFormeAncree(place.type, place.rotation);

    forme.forEach((cellule, index) => {
      const colonne = place.origine.numeroColonne + cellule.colonne;
      const ligne = place.origine.numeroLigne + cellule.ligne;

      occupation.set(`${colonne},${ligne}`, {
        biome: place.biomes[index] ?? "bleu",
        id: place.id,
      });
    });
  }

  const formeCandidate = tournerFormeAncree(tetromino.type, rotation);

  // Construire les cellules de la nouvelle pièce.
  const candidat = new Map<string, Biome>();

  const cellulesCandidates: CelluleAvecBiome[] =
    formeCandidate.map((cellule, index) => {
      const colonne = origine.numeroColonne + cellule.colonne;
      const ligne = origine.numeroLigne + cellule.ligne;
      const biome = tetromino.biomes[index] ?? "bleu";

      candidat.set(`${colonne},${ligne}`, biome);

      return { colonne, ligne, biome };
    });

  // Calculer les contacts avec les pièces déjà placées.
  let aretesIdentiques = 0;
  let nombreAretes = 0;

  for (const cellule of cellulesCandidates) {
    for (const [dx, dy] of directions) {
      const cleVoisine =
        `${cellule.colonne + dx},${cellule.ligne + dy}`;

      const voisin = occupation.get(cleVoisine);

      if (voisin !== undefined) {
        nombreAretes++;

        if (cellule.biome === voisin.biome) {
          aretesIdentiques++;
        }
      }
    }
  }

  // SCÉNARIO 1 :
  // La nouvelle pièce est la pièce centrale posée en dernier.
  const fermetureNouvellePiece = verifierContourFerme(
    cellulesCandidates,
    occupation,
    tetromino.id,
    candidat,
  );

  // SCÉNARIO 2 :
  // Une pièce déjà posée est la pièce centrale.
  let nombreFermeturesPiecesExistantes = 0;

  for (const place of places) {
    const forme = tournerFormeAncree(place.type, place.rotation);

    const cellulesCentrales: CelluleAvecBiome[] =
      forme.map((cellule, index) => ({
        colonne: place.origine.numeroColonne + cellule.colonne,
        ligne: place.origine.numeroLigne + cellule.ligne,
        biome: place.biomes[index] ?? "bleu",
      }));

    const etaitDejaFermee = verifierContourFerme(
      cellulesCentrales,
      occupation,
      place.id,
      new Map<string, Biome>(),
    );
    const estFermee = verifierContourFerme(
      cellulesCentrales,
      occupation,
      place.id,
      candidat,
    );

    if (!etaitDejaFermee && estFermee) {
      nombreFermeturesPiecesExistantes++;
    }
  }

  const nombrePiecesCompletes =
    nombreFermeturesPiecesExistantes + (fermetureNouvellePiece ? 1 : 0);
  const bonusParfait = nombrePiecesCompletes * 10;

  const pointsPose = 1;
  const total = pointsPose + aretesIdentiques + bonusParfait;

  return {
    pointsPose,
    aretesIdentiques,
    nombreAretes,
    bonusParfait,
    total,
  };
}
