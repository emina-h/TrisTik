import type { CelluleTetromino, TypeTetromino } from "./type.ts";

export const FORMES: Record<TypeTetromino, CelluleTetromino[]> = {
    I: [
        { colonne: 0, ligne: 0 },
        { colonne: 1, ligne: 0 },
        { colonne: 2, ligne: 0 },
        { colonne: 3, ligne: 0 },
    ],
    O: [
        { colonne: 0, ligne: 0 },
        { colonne: 1, ligne: 0 },
        { colonne: 0, ligne: 1 },
        { colonne: 1, ligne: 1 },
    ],
    T: [
        { colonne: 0, ligne: 0 },
        { colonne: 1, ligne: 0 },
        { colonne: 2, ligne: 0 },
        { colonne: 1, ligne: 1 },
    ],
    S: [
        { colonne: 1, ligne: 0 },
        { colonne: 2, ligne: 0 },
        { colonne: 0, ligne: 1 },
        { colonne: 1, ligne: 1 },
    ],
    Z: [
        { colonne: 0, ligne: 0 },
        { colonne: 1, ligne: 0 },
        { colonne: 1, ligne: 1 },
        { colonne: 2, ligne: 1 },
    ],
    J: [
        { colonne: 0, ligne: 0 },
        { colonne: 0, ligne: 1 },
        { colonne: 1, ligne: 1 },
        { colonne: 2, ligne: 1 },
    ],
    L: [
        { colonne: 2, ligne: 0 },
        { colonne: 0, ligne: 1 },
        { colonne: 1, ligne: 1 },
        { colonne: 2, ligne: 1 },
    ],
};

export const COULEURS_TETROMINOS: Record<TypeTetromino, string> = {
    I: "#22d3ee",
    O: "#facc15",
    T: "#c084fc",
    S: "#4ade80",
    Z: "#fb7185",
    J: "#60a5fa",
    L: "#fb923c",
};

export const NOMS_TETROMINOS: Record<TypeTetromino, string> = {
    I: "I — Barre",
    O: "O — Carré",
    T: "T — T",
    S: "S — S",
    Z: "Z — Z",
    J: "J — J",
    L: "L — L",
};

export const TYPES_TETROMINOS: TypeTetromino[] = [
    "I", "O", "T", "S", "Z", "J", "L",
];

export function creerTetromino(): import("./type.ts").Tetromino {
    const type =
        TYPES_TETROMINOS[Math.floor(Math.random() * TYPES_TETROMINOS.length)];

    return {
        id: crypto.randomUUID(),
        type,
    };
}

export function creerFileTetrominos(nombre = 30) {
    return Array.from({ length: nombre }, () => creerTetromino());
}