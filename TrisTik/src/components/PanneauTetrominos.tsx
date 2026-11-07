import ApercuTetromino from "./ApercuTetrominos.tsx";

import { NOMS_TETROMINOS } from "../tetrominos/config.ts";

import type { Tetromino } from "../tetrominos/types.ts";

import type { ResultatScore } from "../tetrominos/score.ts";

import { useRef, useState } from "react";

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
// todo : diviser le panneau en plusieurs composants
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
  const tetrominosSuivants = prochains.slice(1, 4);
  const fichierRef = useRef<HTMLInputElement>(null);
  const [survolZoneImport, setSurvolZoneImport] = useState(false);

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

      {tetrominoActuel && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            padding: 8,
            background: "#2d493f",
            border: "2px solid #b4e6c7",
            borderRadius: 8,
            opacity: partieTerminee ? 0.5 : 1,
          }}
        >
          <div
            style={{
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            Tétromino actuel
          </div>

          <ApercuTetromino
            type={tetrominoActuel.type}
            biomes={tetrominoActuel.biomes}
            rotation={rotation}
            taille={24}
          />

          <div
            style={{
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            {NOMS_TETROMINOS[tetrominoActuel.type]}
          </div>
        </div>
      )}

      <div
        style={{
          padding: 12,
          background: "#192b25",
          border: "1px solid #40584d",
          borderRadius: 8,
        }}
      >
        <h3
          style={{
            margin: "0 0 12px",
            fontSize: 15,
          }}
        >
          Tétrominos suivants
        </h3>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          {tetrominosSuivants.map((tetromino) => (
            <div
              key={tetromino.id}
              title={NOMS_TETROMINOS[tetromino.type]}
              style={{
                alignSelf: "center",
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                padding: 6,
                background: "#20362f",
                border: "1px solid #40584d",
                borderRadius: 6,
                width: "fit-content",
                maxWidth: "100%",
              }}
            >
              <ApercuTetromino
                type={tetromino.type}
                biomes={tetromino.biomes}
                rotation={0}
                taille={18}
              />

              <span
                style={{
                  fontSize: 12,
                  textAlign: "center",
                  color: "#a9b8ae",
                }}
              >
                {NOMS_TETROMINOS[tetromino.type]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* AFFICHAGE DU SCORE */}
      <div
        style={{
          padding: 12,
          background: "#192b25",
          border: "1px solid #40584d",
          borderRadius: 8,
        }}
      >
        <h3 style={{ margin: "0 0 8px", fontSize: 15 }}>Score de la partie</h3>

        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: "#b4e6c7",
            marginBottom: 12,
          }}
        >
          {scoreTotal} pts
        </div>

        <div
          data-testid="score-routes"
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 12,
            color: "#a9b8ae",
            marginTop: -6,
            marginBottom: 12,
          }}
        >
          <span>Routes ({nombreRoutes})</span>
          <strong>+{scoreRoutes}</strong>
        </div>

        <div
          style={{
            borderTop: "1px solid #40584d",
            paddingTop: 10,
            fontSize: 12,
            color: "#a9b8ae",
          }}
        >
          <p style={{ margin: "4px 0" }}>Dernière pièce posée</p>

          {dernierScore ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Pose</span>
                <strong>+{dernierScore.pointsPose}</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Contacts identiques</span>
                <strong>+{dernierScore.aretesIdentiques}</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Bonus placement parfait</span>
                <strong>+{dernierScore.bonusParfait}</strong>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 8,
                  paddingTop: 8,
                  borderTop: "1px solid #40584d",
                  color: "#b4e6c7",
                  fontSize: 14,
                }}
              >
                <strong>Points gagnés</strong>
                <strong>+{dernierScore.total}</strong>
              </div>

              <p style={{ margin: "8px 0 0", fontSize: 11 }}>
                {dernierScore.aretesIdentiques} / {dernierScore.nombreAretes}{" "}
                arêtes correspondantes
              </p>
            </>
          ) : (
            <p style={{ margin: 0 }}>Aucun tétromino posé.</p>
          )}
        </div>
      </div>
      {/* FIN AFFICHAGE DU SCORE */}

      <div>
        <p
          style={{
            fontSize: 13,
            margin: "0 0 8px",
          }}
        >
          Rotation du bloc actuel
        </p>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            disabled={partieTerminee}
            onClick={onTournerAntihoraire}
            aria-label="Tourner dans le sens antihoraire"
            title="Tourner dans le sens antihoraire"
            style={{
              flex: 1,
              padding: "10px 4px",
              cursor: partieTerminee ? "not-allowed" : "pointer",
              opacity: partieTerminee ? 0.5 : 1,
            }}
          >
            ↺ Antihoraire
          </button>

          <button
            type="button"
            disabled={partieTerminee}
            onClick={onTournerHoraire}
            aria-label="Tourner dans le sens horaire"
            title="Tourner dans le sens horaire"
            style={{
              flex: 1,
              padding: "10px 4px",
              cursor: partieTerminee ? "not-allowed" : "pointer",
              opacity: partieTerminee ? 0.5 : 1,
            }}
          >
            ↻ Horaire
          </button>
        </div>
      </div>

      {/* Import et export de partie */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          marginTop: 12,
        }}
      >
        <button
          type="button"
          onClick={onExporter}
          style={{
            padding: "10px 12px",
            cursor: "pointer",
          }}
        >
          Exporter la partie
        </button>

        <button
          type="button"
          onClick={onExporterSous}
          style={{
            padding: "10px 12px",
            cursor: "pointer",
          }}
        >
          Exporter sous...
        </button>

        <button
          type="button"
          onClick={() => fichierRef.current?.click()}
          style={{
            padding: "10px 12px",
            cursor: "pointer",
          }}
        >
          Choisir un fichier
        </button>

        <input
          ref={fichierRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(evenement) => {
            const fichier = evenement.target.files?.[0];

            if (fichier) {
              void onImporter(fichier);
            }

            // Permet de sélectionner à nouveau le même fichier.
            evenement.target.value = "";
          }}
        />

        <div
          role="region"
          aria-label="Zone de dépôt pour importer une partie"
          onDragOver={(evenement) => {
            evenement.preventDefault();
            evenement.dataTransfer.dropEffect = "copy";
            setSurvolZoneImport(true);
          }}
          onDragLeave={() => setSurvolZoneImport(false)}
          onDrop={(evenement) => {
            evenement.preventDefault();
            setSurvolZoneImport(false);
            const fichier = evenement.dataTransfer.files[0];

            if (fichier) {
              void onImporter(fichier);
            }
          }}
          style={{
            padding: 12,
            textAlign: "center",
            color: "#a9b8ae",
            background: survolZoneImport ? "#2d493f" : "#192b25",
            border: `1px dashed ${survolZoneImport ? "#b4e6c7" : "#6c887a"}`,
            borderRadius: 6,
            fontSize: 13,
          }}
        >
          Déposer un fichier JSON ici
        </div>
      </div>

      <button
        type="button"
        className="danger"
        onClick={onReinitialiser}
        style={{
          marginTop: "auto",
          padding: "10px 12px",
          cursor: "pointer",
        }}
      >
        Tout réinitialiser
      </button>
    </aside>
  );
}
