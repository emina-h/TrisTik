import type { CaseDeGrille } from "../grid/types.tsx";

export type TypeTetromino = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export interface Tetromino {
    id: string;
    type: TypeTetromino;
}

export interface TetrominoPlace {
    id: string;
    type: TypeTetromino;
    origine: CaseDeGrille;
    rotation: number;
}

export interface CelluleTetromino {
    colonne: number;
    ligne: number;
}