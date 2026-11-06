import { useCallback, useEffect, useMemo, useState } from "react";
import RoutesAffichees from "./components/RoutesAffichees.tsx";
import { calculerRoutesDepuisPieces } from "./routes/route.ts";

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

import {
  creerSauvegarde,
  verifierSauvegarde,
} from "./sauvegarde.ts";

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
  const partieTerminee =
    tetrominoSelectionne !== null &&
    !existeUnPlacementPossible(
      tetrominoSelectionne,
      tetrominosPlaces,
    );

  // Routes entre les régions noires : recalculées à chaque placement.
  const { routes, scoreRoutes } = useMemo(
    () => calculerRoutesDepuisPieces(tetrominosPlaces),
    [tetrominosPlaces],
  );

  // Score affiché : points de placement + 1 point par case de route.
  const scoreAffiche = scoreTotal + scoreRoutes;
  // Rotation horaire.
  const tournerHoraire = useCallback(() => {
    setRotation((ancienneRotation) => (
      (ancienneRotation + 1) % 4
    ));
  }, []);

  // Rotation antihoraire.
  const tournerAntihoraire = useCallback(() => {
    setRotation((ancienneRotation) => (
      (ancienneRotation + 3) % 4
    ));
  }, []);

  /**
   * Export de la partie actuelle dans un fichier JSON.
   */
  const exporterPartie = () => {
    const nomSaisi = window.prompt(
      "Nom du fichier de sauvegarde :",
      "sauvegarde-tristik",
    );

    if (nomSaisi === null) {
      return;
    }

    const nomFichier = nomSaisi.trim();

    if (nomFichier.length === 0) {
      window.alert("Le nom du fichier ne peut pas être vide.");
      return;
    }

    const sauvegarde = creerSauvegarde(
      prochains,
      rotation,
      tetrominosPlaces,
      scoreTotal,
      dernierScore,
    );

    const contenu = JSON.stringify(sauvegarde, null, 2);

    const fichier = new Blob(
      [contenu],
      { type: "application/json" },
    );

    const url = URL.createObjectURL(fichier);
    const lien = document.createElement("a");

    lien.href = url;
    lien.download = `${nomFichier.replace(/\.json$/i, "")}.json`;

    document.body.appendChild(lien);
    lien.click();
    document.body.removeChild(lien);

    URL.revokeObjectURL(url);
  };

  /**
   * Import d'une partie depuis un fichier JSON.
   */
  const importerPartie = async (fichier: File) => {
    try {
      const contenu = await fichier.text();
      const donnees: unknown = JSON.parse(contenu);

      if (!verifierSauvegarde(donnees)) {
        window.alert(
          "Ce fichier ne correspond pas à une sauvegarde TrisTik valide.",
        );
        return;
      }

      // Restaurer toutes les données de la partie.
      setProchains(donnees.prochains);
      setRotation(donnees.rotation);
      setTetrominosPlaces(donnees.tetrominosPlaces);
      setScoreTotal(donnees.scoreTotal);
      setDernierScore(donnees.dernierScore);
    } catch {
      window.alert(
        "Impossible de lire ce fichier JSON.",
      );
    }
  };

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
    setScoreTotal(
      (ancienScore) => ancienScore + resultatScore.total,
    );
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

            <RoutesAffichees routes={routes} />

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
          onExporter={exporterPartie}
          onImporter={importerPartie}
          partieTerminee={partieTerminee}
          scoreTotal={scoreAffiche}
          scoreRoutes={scoreRoutes}
          nombreRoutes={routes.length}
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