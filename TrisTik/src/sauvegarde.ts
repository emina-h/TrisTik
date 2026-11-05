import type {
  Tetromino,
  TetrominoPlace,
  TypeTetromino,
} from "./tetrominos/types.ts";
import type { Biome } from "./biomes/config.ts";
import type { ResultatScore } from "./tetrominos/score.ts";

export interface Sauvegarde {
  version: 1;
  dateSauvegarde: string;
  prochains: Tetromino[];
  rotation: number;
  tetrominosPlaces: TetrominoPlace[];
  scoreTotal: number;
  dernierScore: ResultatScore | null;
}

const TYPES_TETROMINOS: TypeTetromino[] = [
  "I", "O", "T", "S", "Z", "J", "L",
];

const BIOMES: Biome[] = [
  "noir", "rouge", "vert", "jaune", "bleu",
];

function estUnObjet(valeur: unknown): valeur is Record<string, unknown> {
  return typeof valeur === "object" && valeur !== null;
}

function verifierBiomes(valeur: unknown): valeur is Biome[] {
  return (
    Array.isArray(valeur) &&
    valeur.length === 4 &&
    valeur.every((biome) => BIOMES.includes(biome as Biome))
  );
}

function verifierTetromino(valeur: unknown): valeur is Tetromino {
  if (!estUnObjet(valeur)) {
    return false;
  }

  return (
    typeof valeur.id === "string" &&
    TYPES_TETROMINOS.includes(valeur.type as TypeTetromino) &&
    verifierBiomes(valeur.biomes)
  );
}

function verifierTetrominoPlace(
  valeur: unknown,
): valeur is TetrominoPlace {
  if (!estUnObjet(valeur) || !estUnObjet(valeur.origine)) {
    return false;
  }

  const origine = valeur.origine;

  return (
    typeof valeur.id === "string" &&
    TYPES_TETROMINOS.includes(valeur.type as TypeTetromino) &&
    verifierBiomes(valeur.biomes) &&
    Number.isInteger(origine.numeroColonne) &&
    Number.isInteger(origine.numeroLigne) &&
    Number.isInteger(valeur.rotation) &&
    Number(valeur.rotation) >= 0 &&
    Number(valeur.rotation) <= 3
  );
}

function verifierDernierScore(
  valeur: unknown,
): valeur is ResultatScore | null {
  if (valeur === null) {
    return true;
  }

  if (!estUnObjet(valeur)) {
    return false;
  }

  return (
    typeof valeur.pointsPose === "number" &&
    typeof valeur.aretesIdentiques === "number" &&
    typeof valeur.nombreAretes === "number" &&
    typeof valeur.bonusParfait === "number" &&
    typeof valeur.total === "number"
  );
}

/**
 * Vérifie qu'un fichier JSON correspond à une sauvegarde TrisTik.
 */
export function verifierSauvegarde(
  valeur: unknown,
): valeur is Sauvegarde {
  if (!estUnObjet(valeur)) {
    return false;
  }

  return (
    valeur.version === 1 &&
    typeof valeur.dateSauvegarde === "string" &&
    Array.isArray(valeur.prochains) &&
    valeur.prochains.length === 4 &&
    valeur.prochains.every(verifierTetromino) &&
    Number.isInteger(valeur.rotation) &&
    Number(valeur.rotation) >= 0 &&
    Number(valeur.rotation) <= 3 &&
    Array.isArray(valeur.tetrominosPlaces) &&
    valeur.tetrominosPlaces.every(verifierTetrominoPlace) &&
    typeof valeur.scoreTotal === "number" &&
    Number.isFinite(valeur.scoreTotal) &&
    verifierDernierScore(valeur.dernierScore)
  );
}

/**
 * Construit l'objet qui sera transformé en fichier JSON.
 */
export function creerSauvegarde(
  prochains: Tetromino[],
  rotation: number,
  tetrominosPlaces: TetrominoPlace[],
  scoreTotal: number,
  dernierScore: ResultatScore | null,
): Sauvegarde {
  return {
    version: 1,
    dateSauvegarde: new Date().toISOString(),
    prochains,
    rotation,
    tetrominosPlaces,
    scoreTotal,
    dernierScore,
  };
}