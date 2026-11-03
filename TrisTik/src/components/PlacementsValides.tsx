
import { useMemo } from "react";

import { useGrille } from "../context/useGrille.ts";

import {
  calculerPlageVisible,
  positionXDuBordGaucheDeColonne,
  positionYDuBordHautDeLigne,
} from "../grid/geometrie.ts";

import { BIOMES } from "../biomes/config.ts";

import {
  trouverPlacementsValides,
} from "../tetrominos/placement.ts";

import type {
  Tetromino,
  TetrominoPlace,
} from "../tetrominos/types.ts";

interface ProprietesPlacementsValides {
  tetromino: Tetromino | null;
  rotation: number;
  places: TetrominoPlace[];
}

export default function PlacementsValides({
  tetromino,
  rotation,
  places,
}: ProprietesPlacementsValides) {
  const { camera, dimensionsZone } = useGrille();

  const plage = calculerPlageVisible(
    camera,
    dimensionsZone,
  );

  const candidats = useMemo(() => {
    if (!tetromino || places.length === 0) {
      return [];
    }

    return trouverPlacementsValides(
      tetromino,
      rotation,
      places,
    );
  }, [tetromino, rotation, places]);

  if (!tetromino || places.length === 0) {
    return null;
  }

  const taille = camera.tailleCaseEnPixels;

  return (
    <>
      {candidats.map(({ origine, cellules }) =>
        cellules.map((cellule, index) => {
          const colonne =
            origine.numeroColonne + cellule.colonne;

          const ligne =
            origine.numeroLigne + cellule.ligne;

          const estVisible =
            colonne >= plage.premiereColonneVisible &&
            colonne <= plage.derniereColonneVisible &&
            ligne >= plage.premiereLigneVisible &&
            ligne <= plage.derniereLigneVisible;

          if (!estVisible) {
            return null;
          }

          const biome =
            tetromino.biomes[index] ?? "bleu";

          return (
            <div
              key={`${origine.numeroColonne},${origine.numeroLigne}-${index}`}
              data-testid="placement-valide"
              title={`Placement possible - ${BIOMES[biome].nom}`}
              className="case-biome"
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

                background: "#D3D3D3",
                opacity: 0.22,

                border: "2px solid #16a34a",
                borderRadius: 3,

                pointerEvents: "none",
                zIndex: 1,
              }}
            />
          );
        }),
      )}
    </>
  );
}
