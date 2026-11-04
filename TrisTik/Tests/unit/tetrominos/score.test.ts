import { describe, expect, it } from "vitest";
import { calculerScorePlacement } from "../../../src/tetrominos/score.ts";
import type { Tetromino, TetrominoPlace } from "../../../src/tetrominos/types.ts";

describe("Calcul du score", () => {
  it("attribue uniquement le point de pose sans contact", () => {
    const tetromino: Tetromino = {
      id: "nouveau",
      type: "O",
      biomes: ["noir", "noir", "noir", "noir"],
    };

    const resultat = calculerScorePlacement(
      tetromino,
      0,
      { numeroColonne: 0, numeroLigne: 0 },
      [],
    );

    expect(resultat).toEqual({
      pointsPose: 1,
      aretesIdentiques: 0,
      nombreAretes: 0,
      bonusParfait: 0,
      total: 1,
    });
  });

  it("ne donne aucun point pour des contacts de biomes différents", () => {
    const existant: TetrominoPlace = {
      id: "existant",
      type: "O",
      biomes: ["noir", "noir", "noir", "noir"],
      origine: { numeroColonne: 0, numeroLigne: 0 },
      rotation: 0,
    };
    const nouveau: Tetromino = {
      id: "nouveau",
      type: "O",
      biomes: ["rouge", "rouge", "rouge", "rouge"],
    };

    const resultat = calculerScorePlacement(
      nouveau,
      0,
      { numeroColonne: 2, numeroLigne: 0 },
      [existant],
    );

    expect(resultat.nombreAretes).toBe(2);
    expect(resultat.aretesIdentiques).toBe(0);
    expect(resultat.bonusParfait).toBe(0);
    expect(resultat.total).toBe(1);
  });

  it("ajoute un point par contact de même biome sans bonus si le placement est incomplet", () => {
    const existant: TetrominoPlace = {
      id: "existant",
      type: "O",
      biomes: ["noir", "noir", "noir", "noir"],
      origine: { numeroColonne: 0, numeroLigne: 0 },
      rotation: 0,
    };
    const nouveau: Tetromino = {
      id: "nouveau",
      type: "O",
      biomes: ["noir", "rouge", "rouge", "rouge"],
    };

    const resultat = calculerScorePlacement(
      nouveau,
      0,
      { numeroColonne: 2, numeroLigne: 0 },
      [existant],
    );

    expect(resultat.nombreAretes).toBe(2);
    expect(resultat.aretesIdentiques).toBe(1);
    expect(resultat.bonusParfait).toBe(0);
    expect(resultat.total).toBe(2);
  });

  it("ajoute le bonus quand tous les côtés extérieurs sont couverts par le même biome", () => {
    const existants: TetrominoPlace[] = [
      {
        id: "haut",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: 0, numeroLigne: -2 },
        rotation: 0,
      },
      {
        id: "bas",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: 0, numeroLigne: 2 },
        rotation: 0,
      },
      {
        id: "gauche",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: -2, numeroLigne: 0 },
        rotation: 0,
      },
      {
        id: "droite",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: 2, numeroLigne: 0 },
        rotation: 0,
      },
    ];
    const nouveau: Tetromino = {
      id: "nouveau",
      type: "O",
      biomes: ["noir", "noir", "noir", "noir"],
    };

    const resultat = calculerScorePlacement(
      nouveau,
      0,
      { numeroColonne: 0, numeroLigne: 0 },
      existants,
    );

    expect(resultat.nombreAretes).toBe(8);
    expect(resultat.aretesIdentiques).toBe(8);
    expect(resultat.bonusParfait).toBe(10);
    expect(resultat.total).toBe(19);
  });
});