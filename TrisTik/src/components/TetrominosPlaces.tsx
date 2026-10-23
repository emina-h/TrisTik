import { useGrille } from "../context/useGrille.ts";
import {
    positionXDuBordGaucheDeColonne,
    positionYDuBordHautDeLigne,
} from "../grid/geometrie.ts";
import {
    COULEURS_TETROMINOS,
    tournerFormeAncree,
} from "../tetrominos/config.ts";
import type { TetrominoPlace } from "../tetrominos/types.ts";

interface ProprietesTetrominosPlaces {
    tetrominos: TetrominoPlace[];
}

export default function TetrominosPlaces({
    tetrominos,
}: ProprietesTetrominosPlaces) {
    const { camera, dimensionsZone } = useGrille();
    const taille = camera.tailleCaseEnPixels;

    return (
        <>
            {tetrominos.map((tetromino) =>
                tournerFormeAncree(
                    tetromino.type,
                    tetromino.rotation,
                ).map((cellule, index) => {
                    const colonne =
                        tetromino.origine.numeroColonne + cellule.colonne;
                    const ligne =
                        tetromino.origine.numeroLigne + cellule.ligne;

                    return (
                        <div
                            key={`${tetromino.id}-${index}`}
                            data-testid="tetromino-place"
                            title={`Tétromino ${tetromino.type}`}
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
                                background: COULEURS_TETROMINOS[
                                    tetromino.type
                                ],
                                border: "2px solid rgba(0, 0, 0, 0.35)",
                                borderRadius: 3,
                                pointerEvents: "none",
                                zIndex: 2,
                            }}
                        />
                    );
                }),
            )}
        </>
    );
}