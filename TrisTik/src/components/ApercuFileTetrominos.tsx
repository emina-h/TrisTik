import ApercuTetromino from "./ApercuTetrominos.tsx";
import { NOMS_TETROMINOS } from "../tetrominos/config.ts";
import type { Tetromino } from "../tetrominos/types.ts";

interface ProprietesApercuFile {
  actuel: Tetromino | undefined;
  suivants: Tetromino[];
  rotation: number;
  partieTerminee: boolean;
}

export default function ApercuFileTetrominos({
  actuel,
  suivants,
  rotation,
  partieTerminee,
}: ProprietesApercuFile) {
  return (
    <>
      {actuel && (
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
          <div style={{ fontWeight: 600, fontSize: 13 }}>Tétromino actuel</div>

          <ApercuTetromino
            type={actuel.type}
            biomes={actuel.biomes}
            rotation={rotation}
            taille={24}
          />

          <div style={{ fontWeight: 600, fontSize: 13 }}>
            {NOMS_TETROMINOS[actuel.type]}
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
        <h3 style={{ margin: "0 0 12px", fontSize: 15 }}>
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
          {suivants.map((tetromino) => (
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
    </>
  );
}
