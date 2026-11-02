import type { CaseDeGrille } from "../grid/types.tsx";
import type { Biome } from "../biomes/config.ts";

export type TypeTetromino = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export interface Tetromino {
  id: string;
  type: TypeTetromino;
  // Un biome pour chacun des quatre carrés.
  biomes: Biome[];
}

export interface TetrominoPlace {
  id: string;
  type: TypeTetromino;
  biomes: Biome[];
  origine: CaseDeGrille;
  rotation: number;
}

export interface CelluleTetromino {
  colonne: number;
  ligne: number;
}