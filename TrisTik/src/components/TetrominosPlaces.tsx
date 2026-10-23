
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
            {tetrominos.map((tetromino) => {
                const forme = tournerFormeAncree(
                    tetromino.type,
                    tetromino.rotation,
                );

                return forme.map((cellule, index) => {
                    const colonne =
                        tetromino.origine.numeroColonne + cellule.colonne;
                    const ligne =
                        tetromino.origine.numeroLigne + cellule.ligne;

                    const possedeVoisin = (
                        deltaColonne: number,
                        deltaLigne: number,
                    ) =>
                        forme.some(
                            (autre) =>
                                autre.colonne === cellule.colonne + deltaColonne &&
                                autre.ligne === cellule.ligne + deltaLigne,
                        );

                    const haut = possedeVoisin(0, -1);
                    const droite = possedeVoisin(1, 0);
                    const bas = possedeVoisin(0, 1);
                    const gauche = possedeVoisin(-1, 0);

                    const bordInterieur = "1px solid rgba(255, 255, 255, 0.45)";
                    const bordExterieur = "2px solid #17211d";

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
                                background: COULEURS_TETROMINOS[tetromino.type],
                                borderTop: haut ? bordInterieur : bordExterieur,
                                borderRight: droite ? bordInterieur : bordExterieur,
                                borderBottom: bas ? bordInterieur : bordExterieur,
                                borderLeft: gauche ? bordInterieur : bordExterieur,
                                borderRadius: 2,
                                pointerEvents: "none",
                                zIndex: 2,
                            }}
                        />
                    );
                });
            })}
        </>
    );
}
