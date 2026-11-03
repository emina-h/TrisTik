
import ApercuTetromino from "./ApercuTetrominos.tsx";

import {
  NOMS_TETROMINOS,
} from "../tetrominos/config.ts";

import type {
  Tetromino,
} from "../tetrominos/types.ts";

interface ProprietesPanneau {
  prochains: Tetromino[];
  rotation: number;
  nombrePlaces: number;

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
}: ProprietesPanneau) {
  const tetrominoActuel = prochains[0];
  const tetrominosSuivants = prochains.slice(1, 4);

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
        <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>
          Tétrominos
        </h2>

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
          Les contours verts indiquent les placements
          valides. Ils changent après chaque rotation.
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
            Aucun placement valide n'est disponible,
            même après rotation du tétromino.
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
