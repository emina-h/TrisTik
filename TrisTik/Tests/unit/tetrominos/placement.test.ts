import { describe, expect, it } from "vitest";
import { verifierPlacement } from "../../../src/tetrominos/placement.ts";
import type { Tetromino, TetrominoPlace } from "../../../src/tetrominos/types.ts";

function creerTetromino(
  id: string,
  biomes: Tetromino["biomes"],
): Tetromino {
  return { id, type: "O", biomes };
}

function creerTetrominoPlace(
  id: string,
  biomes: TetrominoPlace["biomes"],
  numeroColonne: number,
  numeroLigne: number,
): TetrominoPlace {
  return {
    ...creerTetromino(id, biomes),
    origine: { numeroColonne, numeroLigne },
    rotation: 0,
  };
}

describe("verifierPlacement", () => {
  it("refuse le chevauchement avec un tétromino déjà posé", () => {
    const existant = creerTetrominoPlace(
      "existant",
      ["rouge", "rouge", "rouge", "rouge"],
      0,
      0,
    );
    const nouveau = creerTetromino("nouveau", ["rouge", "rouge", "rouge", "rouge"]);

    expect(
      verifierPlacement(
        nouveau,
        0,
        { numeroColonne: 1, numeroLigne: 0 },
        [existant],
      ),
    ).toBe(false);
  });

  it.each([
    { description: "sans contact", origine: { numeroColonne: 3, numeroLigne: 0 } },
    { description: "en diagonale seulement", origine: { numeroColonne: 2, numeroLigne: 2 } },
  ])("refuse un placement $description", ({ origine }) => {
    const existant = creerTetrominoPlace(
      "existant",
      ["rouge", "rouge", "rouge", "rouge"],
      0,
      0,
    );
    const nouveau = creerTetromino("nouveau", ["rouge", "rouge", "rouge", "rouge"]);

    expect(verifierPlacement(nouveau, 0, origine, [existant])).toBe(false);
  });

  it("autorise le contact orthogonal entre deux biomes non bleus", () => {
    const existant = creerTetrominoPlace(
      "existant",
      ["rouge", "rouge", "rouge", "rouge"],
      0,
      0,
    );
    const nouveau = creerTetromino("nouveau", ["vert", "vert", "vert", "vert"]);

    expect(
      verifierPlacement(
        nouveau,
        0,
        { numeroColonne: 2, numeroLigne: 0 },
        [existant],
      ),
    ).toBe(true);
  });

  it.each([
    {
      description: "refuse un nouveau bloc non bleu contre un bloc bleu",
      biomeExistant: "bleu" as const,
      biomeNouveau: "rouge" as const,
      placementAutorise: false,
    },
    {
      description: "autorise un nouveau bloc bleu contre un bloc non bleu",
      biomeExistant: "rouge" as const,
      biomeNouveau: "bleu" as const,
      placementAutorise: true,
    },
  ])("$description", ({ biomeExistant, biomeNouveau, placementAutorise }) => {
    const existant = creerTetrominoPlace(
      "existant",
      [biomeExistant, biomeExistant, biomeExistant, biomeExistant],
      0,
      0,
    );
    const nouveau = creerTetromino(
      "nouveau",
      [biomeNouveau, biomeNouveau, biomeNouveau, biomeNouveau],
    );

    expect(
      verifierPlacement(
        nouveau,
        0,
        { numeroColonne: 2, numeroLigne: 0 },
        [existant],
      ),
    ).toBe(placementAutorise);
  });
});