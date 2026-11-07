import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import RoutesAffichees from "./components/RoutesAffichees.tsx";
import { calculerRoutesDepuisPieces } from "./routes/route.ts";

import Grille from "./components/Grille.tsx";
import PanneauTetrominos from "./components/PanneauTetrominos.tsx";
import TetrominosPlaces from "./components/TetrominosPlaces.tsx";
import ApercuPlacement from "./components/ApercuPlacement.tsx";
import PlacementsValides from "./components/PlacementsValides.tsx";

import type { CaseDeGrille } from "./grid/types.tsx";

import { calculerScorePlacement } from "./tetrominos/score.ts";

import type { ResultatScore } from "./tetrominos/score.ts";

import { stylePage, styleTitre, styleTexteAide } from "./grid/styles.ts";

import { creerFileTetrominos, creerTetromino } from "./tetrominos/config.ts";

import type { TetrominoPlace } from "./tetrominos/types.ts";

import {
  verifierPlacement,
  existeUnPlacementPossible,
} from "./tetrominos/placement.ts";

import { creerSauvegarde, verifierSauvegarde } from "./sauvegarde.ts";

type MessageReponse =
  | { type: "telechargement"; url: string }
  | { type: "contenu"; contenu: string };

export default function App() {
  // File des tétrominos : actuel + trois suivants.
  const [prochains, setProchains] = useState(() => creerFileTetrominos(4));
  const prochainsInitiauxRef = useRef(prochains);
  const travailleurSauvegardeRef = useRef<Worker | null>(null);

  // Rotation du tétromino actuel.
  const [rotation, setRotation] = useState(0);

  // Tétrominos déjà placés sur la grille.
  const [tetrominosPlaces, setTetrominosPlaces] = useState<TetrominoPlace[]>(
    [],
  );

  const [scoreTotal, setScoreTotal] = useState(0);

  const [dernierScore, setDernierScore] = useState<ResultatScore | null>(null);
  const [dialogueRepliExportOuvert, setDialogueRepliExportOuvert] =
    useState(false);
  const [nomFichierExport, setNomFichierExport] =
    useState("sauvegarde-tristik");

  // Le premier élément de la file est toujours le tétromino actuel.
  const tetrominoSelectionne = prochains[0] ?? null;

  // Vérification de la fin de partie.
  const partieTerminee =
    tetrominoSelectionne !== null &&
    !existeUnPlacementPossible(tetrominoSelectionne, tetrominosPlaces);

  // Routes entre les régions noires : recalculées à chaque placement.
  const { routes, scoreRoutes } = useMemo(
    () => calculerRoutesDepuisPieces(tetrominosPlaces),
    [tetrominosPlaces],
  );

  // Score affiché : points de placement + 1 point par case de route.
  const scoreAffiche = scoreTotal + scoreRoutes;
  // Rotation horaire.
  const tournerHoraire = useCallback(() => {
    setRotation((ancienneRotation) => (ancienneRotation + 1) % 4);
  }, []);

  // Rotation antihoraire.
  const tournerAntihoraire = useCallback(() => {
    setRotation((ancienneRotation) => (ancienneRotation + 3) % 4);
  }, []);

  /**
   * Export de la partie actuelle dans un fichier JSON.
   */
  const telechargerSauvegarde = (
    url: string,
    nomFichier = "sauvegarde-tristik",
  ) => {
    const lien = document.createElement("a");

    lien.href = url;
    lien.download = `${nomFichier.replace(/\.json$/i, "")}.json`;
    document.body.appendChild(lien);
    lien.click();
    document.body.removeChild(lien);
  };

  useEffect(() => {
    const travailleur = new Worker(
      new URL("./sauvegarde.worker.ts", import.meta.url),
      { type: "module" },
    );
    travailleurSauvegardeRef.current = travailleur;
    travailleur.postMessage({
      type: "initialiser",
      sauvegarde: creerSauvegarde(prochainsInitiauxRef.current, 0, [], 0, null),
    });
    travailleur.onerror = () => {
      travailleurSauvegardeRef.current = null;
      travailleur.terminate();
      window.alert("Impossible de préparer l'export de la sauvegarde.");
    };

    return () => {
      travailleur.terminate();
      travailleurSauvegardeRef.current = null;
    };
  }, []);

  useEffect(() => {
    travailleurSauvegardeRef.current?.postMessage({
      type: "rotation",
      rotation,
    });
  }, [rotation]);

  const demarrerTelechargement = (nomFichier: string) => {
    const travailleur = travailleurSauvegardeRef.current;

    if (!travailleur) {
      window.alert("Impossible de préparer l'export de la sauvegarde.");
      return;
    }

    travailleur.onmessage = (evenement: MessageEvent<MessageReponse>) => {
      if (evenement.data.type !== "telechargement") {
        return;
      }

      telechargerSauvegarde(evenement.data.url, nomFichier);
      travailleur.onmessage = null;
    };
    travailleur.postMessage({ type: "exporter" });
  };

  const exporterPartie = () => {
    demarrerTelechargement("sauvegarde-tristik");
  };

  const exporterSous = async () => {
    const fenetreAvecSelecteur = window as Window & {
      showSaveFilePicker?: (options: {
        suggestedName: string;
        types: {
          description: string;
          accept: Record<string, string[]>;
        }[];
      }) => Promise<{
        createWritable: () => Promise<{
          write: (contenu: string) => Promise<void>;
          close: () => Promise<void>;
        }>;
      }>;
    };

    if (!fenetreAvecSelecteur.showSaveFilePicker) {
      setNomFichierExport("sauvegarde-tristik");
      setDialogueRepliExportOuvert(true);
      return;
    }

    let fichier: Awaited<
      ReturnType<NonNullable<typeof fenetreAvecSelecteur.showSaveFilePicker>>
    >;

    try {
      fichier = await fenetreAvecSelecteur.showSaveFilePicker({
        suggestedName: "sauvegarde-tristik.json",
        types: [
          {
            description: "Sauvegarde TrisTik",
            accept: { "application/json": [".json"] },
          },
        ],
      });
    } catch (erreur) {
      if (erreur instanceof DOMException && erreur.name === "AbortError") {
        return;
      }

      window.alert("Impossible de choisir un fichier de sauvegarde.");
      return;
    }

    const travailleur = travailleurSauvegardeRef.current;

    if (!travailleur) {
      window.alert("Impossible de préparer l'export de la sauvegarde.");
      return;
    }

    travailleur.onmessage = async (evenement: MessageEvent<MessageReponse>) => {
      if (evenement.data.type !== "contenu") {
        return;
      }

      travailleur.onmessage = null;

      try {
        const flux = await fichier.createWritable();
        await flux.write(evenement.data.contenu);
        await flux.close();
      } catch {
        window.alert("Impossible d'enregistrer la sauvegarde.");
      }
    };
    travailleur.postMessage({ type: "exporterContenu" });
  };

  const confirmerExportDeRepli = (
    evenement: React.FormEvent<HTMLFormElement>,
  ) => {
    evenement.preventDefault();
    const nomFichier = nomFichierExport.trim();

    if (nomFichier.length === 0) {
      return;
    }

    setDialogueRepliExportOuvert(false);
    demarrerTelechargement(nomFichier);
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
      travailleurSauvegardeRef.current?.postMessage({
        type: "remplacer",
        sauvegarde: donnees,
      });
    } catch {
      window.alert("Impossible de lire ce fichier JSON.");
    }
  };

  // Gestion des raccourcis clavier.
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

    const prochainsMisAJour = [...prochains.slice(1), creerTetromino()];
    setTetrominosPlaces((places) => [...places, nouveauTetrominoPlace]);

    // Le bloc suivant devient automatiquement actif.
    setProchains(prochainsMisAJour);
    travailleurSauvegardeRef.current?.postMessage({
      type: "placement",
      tetrominoPlace: nouveauTetrominoPlace,
      prochains: prochainsMisAJour,
      scoreTotal: scoreTotal + resultatScore.total,
      dernierScore: resultatScore,
    });

    setRotation(0);
  };

  /**
   * Réinitialisation complète de la partie.
   */
  const reinitialiser = () => {
    const nouvelleFile = creerFileTetrominos(4);
    setTetrominosPlaces([]);
    setProchains(nouvelleFile);
    setRotation(0);
    setScoreTotal(0);
    setDernierScore(null);
    travailleurSauvegardeRef.current?.postMessage({
      type: "remplacer",
      sauvegarde: creerSauvegarde(nouvelleFile, 0, [], 0, null),
    });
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
        {/* Zone principale : grille */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            height: "100%",
          }}
        >
          <Grille onPlacerTetromino={placerTetromino}>
            {/* Tétrominos déjà placés */}
            <TetrominosPlaces tetrominos={tetrominosPlaces} />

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
          onExporterSous={exporterSous}
          onImporter={importerPartie}
          partieTerminee={partieTerminee}
          scoreTotal={scoreAffiche}
          scoreRoutes={scoreRoutes}
          nombreRoutes={routes.length}
          dernierScore={dernierScore}
        />
      </div>

      <p style={styleTexteAide}>
        Flèches : se déplacer - Shift + ↑ / ↓ : zoomer / dézoomer - Glisser :
        déplacer - R : horaire - Maj + R : antihoraire - Clic : placer
      </p>

      {dialogueRepliExportOuvert && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10,
            display: "grid",
            placeItems: "center",
            padding: 16,
            background: "rgba(0, 0, 0, 0.65)",
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-export-repli"
            onSubmit={confirmerExportDeRepli}
            onKeyDown={(evenement) => {
              if (evenement.key === "Escape") {
                setDialogueRepliExportOuvert(false);
              }
            }}
            style={{
              width: "min(100%, 400px)",
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              color: "#eef3dc",
              background: "#20362f",
              border: "1px solid #6c887a",
              borderRadius: 8,
              boxShadow: "0 12px 40px rgba(0, 0, 0, 0.45)",
            }}
          >
            <h2 id="titre-export-repli" style={{ margin: 0, fontSize: 18 }}>
              Enregistrer la partie
            </h2>

            <label htmlFor="nom-export-repli">Nom du fichier</label>
            <input
              id="nom-export-repli"
              type="text"
              value={nomFichierExport}
              onChange={(evenement) => {
                setNomFichierExport(evenement.target.value);
              }}
              autoFocus
              required
            />

            <p style={{ margin: 0, fontSize: 13, color: "#a9b8ae" }}>
              Le fichier sera téléchargé selon les préférences du navigateur.
            </p>

            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}
            >
              <button
                type="button"
                onClick={() => setDialogueRepliExportOuvert(false)}
              >
                Annuler
              </button>
              <button type="submit" className="action">
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
