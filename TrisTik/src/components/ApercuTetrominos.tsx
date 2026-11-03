import {
  tournerForme,
} from "../tetrominos/config.ts";
import { BIOMES } from "../biomes/config.ts";

import type { Biome } from "../biomes/config.ts";
import type {
  TypeTetromino,
} from "../tetrominos/types.ts";

interface ProprietesApercu {
  type: TypeTetromino;
  taille?: number;
  rotation?: number;
  biomes?: Biome[];
}

export default function ApercuTetromino({
  type,
  taille = 22,
  rotation = 0,
  biomes,
}: ProprietesApercu) {
  const cellules = tournerForme(type, rotation);

  const largeur =
    Math.max(...cellules.map((cellule) => cellule.colonne)) + 1;

  const hauteur =
    Math.max(...cellules.map((cellule) => cellule.ligne)) + 1;

  return (
    <div
      aria-label={`Aperçu du tétromino ${type}`}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${largeur}, ${taille}px)`,
        gridTemplateRows: `repeat(${hauteur}, ${taille}px)`,
        gap: 2,
        flexShrink: 0,
      }}
    >
      {cellules.map((cellule, index) => {
        const biome = biomes?.[index] ?? "bleu";

        return (
          <div
            key={index}
            title={`Biome : ${BIOMES[biome].nom}`}
            className="case-biome"
            style={{
              gridColumn: cellule.colonne + 1,
              gridRow: cellule.ligne + 1,
              background: BIOMES[biome].couleur,
              border: "1px solid rgba(0, 0, 0, 0.25)",
              borderRadius: 3,
              width: taille,
              height: taille,
              boxSizing: "border-box",
            }}
          />
        );
      })}
    </div>
  );
}