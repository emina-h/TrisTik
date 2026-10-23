import {
    COULEURS_TETROMINOS,
    tournerForme,
} from "../tetrominos/config.ts";
import type { TypeTetromino } from "../tetrominos/types.ts";

interface ProprietesApercu {
    type: TypeTetromino;
    taille?: number;
    rotation?: number;
}

export default function ApercuTetromino({
    type,
    taille = 22,
    rotation = 0,
}: ProprietesApercu) {
    const cellules = tournerForme(type, rotation);

    const largeur =
        Math.max(...cellules.map((cellule) => cellule.colonne)) + 1;
    const hauteur =
        Math.max(...cellules.map((cellule) => cellule.ligne)) + 1;

    return (
        <div
            aria-label={`Aperçu du tétromino ${type}`}
            style={{
                display: "grid",
                gridTemplateColumns: `repeat(${largeur}, ${taille}px)`,
                gridTemplateRows: `repeat(${hauteur}, ${taille}px)`,
                gap: 2,
                flexShrink: 0,
            }}
        >
            {cellules.map((cellule, index) => (
                <div
                    key={index}
                    style={{
                        gridColumn: cellule.colonne + 1,
                        gridRow: cellule.ligne + 1,
                        background: COULEURS_TETROMINOS[type],
                        border: "1px solid rgba(0, 0, 0, 0.25)",
                        borderRadius: 3,
                        width: taille,
                        height: taille,
                        boxSizing: "border-box",
                    }}
                />
            ))}
        </div>
    );
}