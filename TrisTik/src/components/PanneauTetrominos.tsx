import ActionsPartie from "./ActionsPartie.tsx";
import ApercuFileTetrominos from "./ApercuFileTetrominos.tsx";
import ScorePartie from "./ScorePartie.tsx";

import type { Tetromino } from "../tetrominos/types.ts";
import type { ResultatScore } from "../tetrominos/score.ts";

interface ProprietesPanneau {
  prochains: Tetromino[];
  rotation: number;
  nombrePlaces: number;
  scoreTotal: number;
  dernierScore: ResultatScore | null;
  onExporter: () => void;
  onExporterSous: () => void;
  onImporter: (fichier: File) => Promise<void>;
  scoreRoutes: number;
  nombreRoutes: number;

  onTournerHoraire: () => void;
  onTournerAntihoraire: () => void;
  onReinitialiser: () => void;

  partieTerminee: boolean;
}
export default function PanneauTetrominos({
  prochains,
  rotation,
  onTournerHoraire,
  onTournerAntihoraire,
  onReinitialiser,
  partieTerminee,
  scoreTotal,
  dernierScore,
  onExporter,
  onExporterSous,
  onImporter,
  scoreRoutes,
  nombreRoutes,
}: ProprietesPanneau) {
  const tetrominoActuel = prochains[0];

  return (
    <aside
      style={{
        width: 250,
        minWidth: 220,
        alignSelf: "stretch",
        padding: 16,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 18,
        background: "#20362f",
        border: "1px solid #40584d",
        borderRadius: 10,
        color: "#eef3dc",
        overflowY: "auto",
      }}
    >
      <div>
        <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>Tétrominos</h2>

        <p style={{ margin: 0, fontSize: 13, color: "#a9b8ae" }}>
          Place les blocs dans l'ordre.
        </p>

        <p
          style={{
            margin: "8px 0 0",
            fontSize: 12,
            color: "#a9b8ae",
          }}
        >
          Les contours verts indiquent les placements valides. Ils changent
          après chaque rotation.
        </p>
      </div>

      {partieTerminee && (
        <div
          role="alert"
          style={{
            padding: 12,
            background: "#5b2525",
            border: "1px solid #ef4444",
            borderRadius: 8,
            color: "#fecaca",
          }}
        >
          <strong>Partie terminée !</strong>

          <p
            style={{
              margin: "6px 0 0",
              fontSize: 13,
            }}
          >
            Aucun placement valide n'est disponible, même après rotation du
            tétromino.
          </p>
        </div>
      )}

      <ApercuFileTetrominos
        actuel={tetrominoActuel}
        suivants={prochains.slice(1, 4)}
        rotation={rotation}
        partieTerminee={partieTerminee}
      />

      <ScorePartie
        scoreTotal={scoreTotal}
        dernierScore={dernierScore}
        scoreRoutes={scoreRoutes}
        nombreRoutes={nombreRoutes}
      />

      <ActionsPartie
        partieTerminee={partieTerminee}
        onTournerHoraire={onTournerHoraire}
        onTournerAntihoraire={onTournerAntihoraire}
        onReinitialiser={onReinitialiser}
        onExporter={onExporter}
        onExporterSous={onExporterSous}
        onImporter={onImporter}
      />
    </aside>
  );
}
