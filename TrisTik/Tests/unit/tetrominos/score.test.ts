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

  it("donne un point par contact de biomes différents", () => {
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
    expect(resultat.total).toBe(3);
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
    expect(resultat.total).toBe(4);
  });

  it("n'ajoute pas le bonus si la pièce adjacente n'est pas entièrement entourée", () => {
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
    expect(resultat.bonusParfait).toBe(0);
    expect(resultat.total).toBe(5);
  });

  it("ajoute le bonus quand la pose complète les bords d'une pièce adjacente", () => {
    const existants: TetrominoPlace[] = [
      {
        id: "adjacente",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: 0, numeroLigne: 0 },
        rotation: 0,
      },
      {
        id: "haut",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: 0, numeroLigne: -2 },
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
        id: "bas",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: 0, numeroLigne: 2 },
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
      { numeroColonne: 2, numeroLigne: 0 },
      existants,
    );

    expect(resultat.nombreAretes).toBe(2);
    expect(resultat.aretesIdentiques).toBe(2);
    expect(resultat.bonusParfait).toBe(10);
    expect(resultat.total).toBe(15);
  });

  it("attribue un bonus pour chaque pièce adjacente complétée", () => {
    const biomesNoirs = ["noir", "noir", "noir", "noir"] as const;
    const existants: TetrominoPlace[] = [
      {
        id: "adjacente-gauche",
        type: "O",
        biomes: [...biomesNoirs],
        origine: { numeroColonne: 0, numeroLigne: 0 },
        rotation: 0,
      },
      {
        id: "haut-gauche",
        type: "O",
        biomes: [...biomesNoirs],
        origine: { numeroColonne: 0, numeroLigne: -2 },
        rotation: 0,
      },
      {
        id: "bas-gauche",
        type: "O",
        biomes: [...biomesNoirs],
        origine: { numeroColonne: 0, numeroLigne: 2 },
        rotation: 0,
      },
      {
        id: "cote-gauche",
        type: "O",
        biomes: [...biomesNoirs],
        origine: { numeroColonne: -2, numeroLigne: 0 },
        rotation: 0,
      },
      {
        id: "adjacente-droite",
        type: "O",
        biomes: [...biomesNoirs],
        origine: { numeroColonne: 4, numeroLigne: 0 },
        rotation: 0,
      },
      {
        id: "haut-droite",
        type: "O",
        biomes: [...biomesNoirs],
        origine: { numeroColonne: 4, numeroLigne: -2 },
        rotation: 0,
      },
      {
        id: "bas-droite",
        type: "O",
        biomes: [...biomesNoirs],
        origine: { numeroColonne: 4, numeroLigne: 2 },
        rotation: 0,
      },
      {
        id: "cote-droit",
        type: "O",
        biomes: [...biomesNoirs],
        origine: { numeroColonne: 6, numeroLigne: 0 },
        rotation: 0,
      },
    ];
    const nouveau: Tetromino = {
      id: "nouveau",
      type: "O",
      biomes: [...biomesNoirs],
    };

    const resultat = calculerScorePlacement(
      nouveau,
      0,
      { numeroColonne: 2, numeroLigne: 0 },
      existants,
    );

    expect(resultat.nombreAretes).toBe(4);
    expect(resultat.aretesIdentiques).toBe(4);
    expect(resultat.bonusParfait).toBe(20);
    expect(resultat.total).toBe(29);
  });

  it("ajoute aussi le bonus quand la pièce posée est entièrement complétée", () => {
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
    expect(resultat.total).toBe(27);
  });

  it("n'ajoute pas le bonus si un contact de la pièce adjacente a un biome différent", () => {
    const existants: TetrominoPlace[] = [
      {
        id: "adjacente",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: 0, numeroLigne: 0 },
        rotation: 0,
      },
      {
        id: "haut",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: 0, numeroLigne: -2 },
        rotation: 0,
      },
      {
        id: "gauche",
        type: "O",
        biomes: ["rouge", "rouge", "rouge", "rouge"],
        origine: { numeroColonne: -2, numeroLigne: 0 },
        rotation: 0,
      },
      {
        id: "bas",
        type: "O",
        biomes: ["noir", "noir", "noir", "noir"],
        origine: { numeroColonne: 0, numeroLigne: 2 },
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
      { numeroColonne: 2, numeroLigne: 0 },
      existants,
    );

    expect(resultat.bonusParfait).toBe(0);
  });
});