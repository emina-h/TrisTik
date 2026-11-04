
import { useCallback, useEffect, useState } from "react";

import Grille from "./components/Grille.tsx";
import PanneauTetrominos from "./components/PanneauTetrominos.tsx";
import TetrominosPlaces from "./components/TetrominosPlaces.tsx";
import ApercuPlacement from "./components/ApercuPlacement.tsx";
import PlacementsValides from "./components/PlacementsValides.tsx";

import type { CaseDeGrille } from "./grid/types.tsx";
import {
  calculerScorePlacement,
} from "./tetrominos/score.ts";

import type {
  ResultatScore,
} from "./tetrominos/score.ts";

import {
  stylePage,
  styleTitre,
  styleTexteAide,
} from "./grid/styles.ts";

import {
  creerFileTetrominos,
  creerTetromino,
} from "./tetrominos/config.ts";

import type {
  TetrominoPlace,
} from "./tetrominos/types.ts";

import {
  verifierPlacement,
  existeUnPlacementPossible,
} from "./tetrominos/placement.ts";

export default function App() {
  // File des tétrominos : actuel + trois suivants.
  const [prochains, setProchains] = useState(
    () => creerFileTetrominos(4),
  );

  // Rotation du tétromino actuel.
  const [rotation, setRotation] = useState(0);

  // Tétrominos déjà placés sur la grille.
  const [tetrominosPlaces, setTetrominosPlaces] =
    useState<TetrominoPlace[]>([]);

  const [scoreTotal, setScoreTotal] = useState(0);

  const [dernierScore, setDernierScore] =
    useState<ResultatScore | null>(null);

  // Le premier élément de la file est toujours le tétromino actuel.
  const tetrominoSelectionne = prochains[0] ?? null;

  // Vérification de la fin de partie.
  // Les quatre rotations sont examinées.
  const partieTerminee =
    tetrominoSelectionne !== null &&
    !existeUnPlacementPossible(
      tetrominoSelectionne,
      tetrominosPlaces,
    );

  // Rotation horaire.
  const tournerHoraire = useCallback(() => {
    setRotation((ancienneRotation) => (
      ancienneRotation + 1
    ) % 4);
  }, []);

  // Rotation antihoraire.
  const tournerAntihoraire = useCallback(() => {
    setRotation((ancienneRotation) => (
      ancienneRotation + 3
    ) % 4);
  }, []);

  // Gestion des raccourcis clavier.
  useEffect(() => {
    function gererToucheClavier(
      evenement: KeyboardEvent,
    ) {
      const cible = evenement.target;

      if (
        cible instanceof HTMLElement &&
        (
          cible.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(
            cible.tagName,
          )
        )
      ) {
        return;
      }

      if (evenement.key.toLowerCase() === "r") {
        evenement.preventDefault();

        if (evenement.shiftKey) {
          tournerAntihoraire();
        } else {
          tournerHoraire();
        }
      }
    }

    window.addEventListener(
      "keydown",
      gererToucheClavier,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        gererToucheClavier,
      );
    };
  }, [
    tournerHoraire,
    tournerAntihoraire,
  ]);

  /**
   * Place le tétromino sur la grille.
   */

  const placerTetromino = (caseCible: CaseDeGrille) => {
    if (!tetrominoSelectionne) {
      return;
    }

    if (
      partieTerminee ||
      !verifierPlacement(
        tetrominoSelectionne,
        rotation,
        caseCible,
        tetrominosPlaces,
      )
    ) {
      return;
    }

    // Calcul du score avant d'ajouter la nouvelle pièce.
    const resultatScore = calculerScorePlacement(
      tetrominoSelectionne,
      rotation,
      caseCible,
      tetrominosPlaces,
    );

    // Mise à jour du score total et du dernier placement.
    setScoreTotal((ancienScore) => ancienScore + resultatScore.total);
    setDernierScore(resultatScore);

    const nouveauTetrominoPlace: TetrominoPlace = {
      id: tetrominoSelectionne.id,
      type: tetrominoSelectionne.type,
      biomes: tetrominoSelectionne.biomes,
      origine: caseCible,
      rotation,
    };

    setTetrominosPlaces((places) => [
      ...places,
      nouveauTetrominoPlace,
    ]);

    // Le bloc suivant devient automatiquement actif.
    setProchains((fileActuelle) => [
      ...fileActuelle.slice(1),
      creerTetromino(),
    ]);

    setRotation(0);
  };


  /**
   * Réinitialisation complète de la partie.
   */
  const reinitialiser = () => {
    setTetrominosPlaces([]);
    setProchains(creerFileTetrominos(4));
    setRotation(0);

    setScoreTotal(0);
    setDernierScore(null);
  };

  return (
    <div style={stylePage}>
      <h1 style={styleTitre}>
        TrisTik
      </h1>

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          gap: 16,
          width: "100%",
          maxWidth: 1600,
          flex: 1,
          minHeight: 0,
          minWidth: 0,
        }}
      >
        {/* Zone principale : grille */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            height: "100%",
          }}
        >
          <Grille
            onPlacerTetromino={placerTetromino}
          >
            {/* Tétrominos déjà placés */}
            <TetrominosPlaces
              tetrominos={tetrominosPlaces}
            />

            {/* Positions autorisées sur la grille */}
            <PlacementsValides
              tetromino={tetrominoSelectionne}
              rotation={rotation}
              places={tetrominosPlaces}
            />

            {/* Aperçu sous le curseur */}
            <ApercuPlacement
              tetromino={tetrominoSelectionne}
              rotation={rotation}
              tetrominosPlaces={tetrominosPlaces}
            />
          </Grille>
        </div>

        {/* Panneau latéral */}
        <PanneauTetrominos
          prochains={prochains}
          rotation={rotation}
          nombrePlaces={tetrominosPlaces.length}
          onTournerHoraire={tournerHoraire}
          onTournerAntihoraire={tournerAntihoraire}
          onReinitialiser={reinitialiser}
          partieTerminee={partieTerminee}
          scoreTotal={scoreTotal}
          dernierScore={dernierScore}
        />
      </div>

      <p style={styleTexteAide}>
        Flèches : se déplacer - Shift + ↑ / ↓ : zoomer / dézoomer
        - Glisser : déplacer - R : horaire - Maj + R : antihoraire
        - Clic : placer
      </p>
    </div>
  );
}
