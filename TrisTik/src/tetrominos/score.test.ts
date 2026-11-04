
import { describe, expect, it } from "vitest";
import { calculerScorePlacement } from "./score.ts";
import type { Tetromino, TetrominoPlace } from "./types.ts";

describe("Calcul du score", () => {
  it("attribue 1 point pour une pièce sans contact", () => {
    const tetromino: Tetromino = {
      id: "1",
      type: "O",
      biomes: ["noir", "noir", "rouge", "rouge"],
    };

    const resultat = calculerScorePlacement(
      tetromino,
      0,
      { numeroColonne: 0, numeroLigne: 0 },
      [],
    );

    expect(resultat.total).toBe(1);
    expect(resultat.bonusParfait).toBe(0);
  });

  it("ajoute un point par arête identique", () => {
    const existant: TetrominoPlace = {
      id: "1",
      type: "O",
      biomes: ["noir", "noir", "noir", "noir"],
      origine: { numeroColonne: 0, numeroLigne: 0 },
      rotation: 0,
    };

    const nouveau: Tetromino = {
      id: "2",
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

  it("attribue 10 points supplémentaires pour un placement parfait", () => {
    const existant: TetrominoPlace = {
      id: "1",
      type: "O",
      biomes: ["noir", "noir", "noir", "noir"],
      origine: { numeroColonne: 0, numeroLigne: 0 },
      rotation: 0,
    };

    const nouveau: Tetromino = {
      id: "2",
      type: "O",
      biomes: ["noir", "noir", "noir", "noir"],
    };

    const resultat = calculerScorePlacement(
      nouveau,
      0,
      { numeroColonne: 2, numeroLigne: 0 },
      [existant],
    );

    expect(resultat.nombreAretes).toBe(2);
    expect(resultat.aretesIdentiques).toBe(2);
    expect(resultat.bonusParfait).toBe(10);
    expect(resultat.total).toBe(13);
  });
});
