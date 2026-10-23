import type {
    CelluleTetromino,
    Tetromino,
    TypeTetromino,
} from "./types.ts";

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

/**
 * Renvoie les cellules du tétromino après un nombre
 * de rotations de 90 degrés dans le sens horaire.
 */
export function tournerForme(
    type: TypeTetromino,
    rotation: number,
): CelluleTetromino[] {
    let cellules = FORMES[type].map((cellule) => ({ ...cellule }));

    const nombreRotations = ((rotation % 4) + 4) % 4;

    // Le carré O ne change pas d'apparence en tournant.
    if (type === "O") {
        return cellules;
    }

    for (let i = 0; i < nombreRotations; i++) {
        cellules = cellules.map((cellule) => ({
            colonne: -cellule.ligne,
            ligne: cellule.colonne,
        }));

        // Ramène les coordonnées pour commencer à (0, 0).
        const minColonne = Math.min(
            ...cellules.map((cellule) => cellule.colonne),
        );
        const minLigne = Math.min(
            ...cellules.map((cellule) => cellule.ligne),
        );

        cellules = cellules.map((cellule) => ({
            colonne: cellule.colonne - minColonne,
            ligne: cellule.ligne - minLigne,
        }));
    }

    return cellules;
}

/**
 * Retourne les cellules avec une origine située sur une cellule occupée.
 * La première cellule de la forme se trouve toujours en (0, 0).
 */
export function tournerFormeAncree(
    type: TypeTetromino,
    rotation: number,
): CelluleTetromino[] {
    const cellules = tournerForme(type, rotation);
    const ancre = cellules[0];

    return cellules.map((cellule) => ({
        colonne: cellule.colonne - ancre.colonne,
        ligne: cellule.ligne - ancre.ligne,
    }));
}

export function creerTetromino(): Tetromino {
    const type =
        TYPES_TETROMINOS[
        Math.floor(Math.random() * TYPES_TETROMINOS.length)
        ];

    return {
        id: crypto.randomUUID(),
        type,
    };
}

export function creerFileTetrominos(nombre = 3): Tetromino[] {
    return Array.from({ length: nombre }, () => creerTetromino());
}