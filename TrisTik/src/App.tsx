import { useCallback, useEffect, useState } from "react";
import Grille from "./components/Grille.tsx";
import PanneauTetrominos from "./components/PanneauTetrominos.tsx";
import TetrominosPlaces from "./components/TetrominosPlaces.tsx";
import ApercuPlacement from "./components/ApercuPlacement.tsx";
import type { CaseDeGrille } from "./grid/types.tsx";
import { stylePage, styleTitre, styleTexteAide } from "./grid/styles.ts";
import {
  creerFileTetrominos,
  creerTetromino,
  tournerFormeAncree,
} from "./tetrominos/config.ts";
import type {
  TetrominoPlace,
} from "./tetrominos/types.ts";

export default function App() {
  const [prochains, setProchains] = useState(() => creerFileTetrominos(4));

  const [rotation, setRotation] = useState(0);

  const [tetrominosPlaces, setTetrominosPlaces] = useState<
    TetrominoPlace[]
  >([]);

  // Le premier bloc de la file est toujours celui à placer.
  const tetrominoSelectionne = prochains[0] ?? null;

  const tournerHoraire = useCallback(() => {
    setRotation((ancienneRotation) => (ancienneRotation + 1) % 4);
  }, []);

  const tournerAntihoraire = useCallback(() => {
    setRotation((ancienneRotation) => (ancienneRotation + 3) % 4);
  }, []);

  useEffect(() => {
    function gererToucheClavier(evenement: KeyboardEvent) {
      const cible = evenement.target;

      if (
        cible instanceof HTMLElement &&
        (cible.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(cible.tagName))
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

    window.addEventListener("keydown", gererToucheClavier);

    return () => {
      window.removeEventListener("keydown", gererToucheClavier);
    };
  }, [tournerHoraire, tournerAntihoraire]);

  const placerTetromino = (caseCible: CaseDeGrille) => {
    if (!tetrominoSelectionne) {
      return;
    }

    const cellules = tournerFormeAncree(
      tetrominoSelectionne.type,
      rotation,
    );

    const casesOccupees = new Set<string>();

    for (const place of tetrominosPlaces) {
      for (
        const cellule of tournerFormeAncree(
          place.type,
          place.rotation,
        )
      ) {
        const colonne =
          place.origine.numeroColonne + cellule.colonne;
        const ligne =
          place.origine.numeroLigne + cellule.ligne;

        casesOccupees.add(`${colonne},${ligne}`);
      }
    }

    const placementValide = cellules.every((cellule) => {
      const colonne = caseCible.numeroColonne + cellule.colonne;
      const ligne = caseCible.numeroLigne + cellule.ligne;

      return !casesOccupees.has(`${colonne},${ligne}`);
    });

    if (!placementValide) {
      return;
    }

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

  const reinitialiser = () => {
    setTetrominosPlaces([]);
    setProchains(creerFileTetrominos(3));
    setRotation(0);
  };

  return (
    <div style={stylePage}>
      <h1 style={styleTitre}>TrisTik</h1>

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
        <div
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            height: "100%",
          }}
        >
          <Grille onPlacerTetromino={placerTetromino}>
            <TetrominosPlaces
              tetrominos={tetrominosPlaces}
            />

            <ApercuPlacement
              tetromino={tetrominoSelectionne}
              rotation={rotation}
              tetrominosPlaces={tetrominosPlaces}
            />
          </Grille>
        </div>

        <PanneauTetrominos
          prochains={prochains}
          rotation={rotation}
          nombrePlaces={tetrominosPlaces.length}
          onTournerHoraire={tournerHoraire}
          onTournerAntihoraire={tournerAntihoraire}
          onReinitialiser={reinitialiser}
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