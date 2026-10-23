import { useGrille } from "../context/useGrille.ts";
import {
    positionXDuBordGaucheDeColonne,
    positionYDuBordHautDeLigne,
} from "../grid/geometrie.ts";
import {
    COULEURS_TETROMINOS,
    tournerFormeAncree,
} from "../tetrominos/config.ts";
import type { Tetromino, TetrominoPlace } from "../tetrominos/types.ts";

interface ProprietesApercuPlacement {
    tetromino: Tetromino | null;
    rotation: number;
    tetrominosPlaces: TetrominoPlace[];
}

export default function ApercuPlacement({
    tetromino,
    rotation,
    tetrominosPlaces,
}: ProprietesApercuPlacement) {
    const { camera, dimensionsZone, caseSurvolee } = useGrille();

    if (!tetromino || !caseSurvolee) {
        return null;
    }

    const cellules = tournerFormeAncree(tetromino.type, rotation);
    const casesOccupees = new Set<string>();

    for (const place of tetrominosPlaces) {
        for (
            const cellule of tournerFormeAncree(place.type, place.rotation)
        ) {
            const colonne = place.origine.numeroColonne + cellule.colonne;
            const ligne = place.origine.numeroLigne + cellule.ligne;

            casesOccupees.add(`${colonne},${ligne}`);
        }
    }

    const valide = cellules.every((cellule) => {
        const colonne = caseSurvolee.numeroColonne + cellule.colonne;
        const ligne = caseSurvolee.numeroLigne + cellule.ligne;

        return !casesOccupees.has(`${colonne},${ligne}`);
    });

    const taille = camera.tailleCaseEnPixels;

    return (
        <>
            {cellules.map((cellule, index) => {
                const colonne =
                    caseSurvolee.numeroColonne + cellule.colonne;
                const ligne =
                    caseSurvolee.numeroLigne + cellule.ligne;

                return (
                    <div
                        key={`${tetromino.id}-${index}`}
                        data-testid="apercu-placement"
                        style={{
                            position: "absolute",
                            left: positionXDuBordGaucheDeColonne(
                                camera,
                                dimensionsZone,
                                colonne,
                            ),
                            top: positionYDuBordHautDeLigne(
                                camera,
                                dimensionsZone,
                                ligne,
                            ),
                            width: taille,
                            height: taille,
                            boxSizing: "border-box",
                            background: valide
                                ? COULEURS_TETROMINOS[tetromino.type]
                                : "#ef4444",
                            opacity: 0.5,
                            border: `2px solid ${valide ? "#17211d" : "#7f1d1d"
                                }`,
                            borderRadius: 4,
                            boxShadow: valide
                                ? "inset 0 0 0 1px rgba(255, 255, 255, 0.25)"
                                : "none",
                            pointerEvents: "none",
                            zIndex: 3,
                        }}
                    />
                );
            })}
        </>
    );
}