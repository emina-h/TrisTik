import type { CaseDeGrille } from "../grid/types.tsx";

export type TypeTetromino = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export type Biome = "noir" | "rouge" | "vert" | "jaune" | "bleu";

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