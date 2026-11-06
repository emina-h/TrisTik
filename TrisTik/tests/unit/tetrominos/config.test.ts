import { afterEach, describe, expect, it, vi } from "vitest";
import { BIOMES } from "../../../src/biomes/config.ts";
import {
  creerFileTetrominos,
  creerTetromino,
  FORMES,
  tournerForme,
  tournerFormeAncree,
  TYPES_TETROMINOS,
} from "../../../src/tetrominos/config.ts";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("formes de tétrominos", () => {
  it.each(TYPES_TETROMINOS)("définit quatre cellules distinctes pour %s", (type) => {
    // Arrange
    const cellules = FORMES[type];

    // Act
    const coordonnees = cellules.map(({ colonne, ligne }) => `${colonne},${ligne}`);

    // Assert
    expect(cellules).toHaveLength(4);
    expect(new Set(coordonnees).size).toBe(4);
  });
});

describe("tournerForme", () => {
  it("fait pivoter la forme I de l'horizontale vers la verticale", () => {
    // Arrange
    const formeInitiale = FORMES.I;

    // Act
    const formeTournee = tournerForme("I", 1);

    // Assert
    expect(formeTournee).toEqual([
      { colonne: 0, ligne: 0 },
      { colonne: 0, ligne: 1 },
      { colonne: 0, ligne: 2 },
      { colonne: 0, ligne: 3 },
    ]);
    expect(FORMES.I).toEqual(formeInitiale);
  });

  it.each(TYPES_TETROMINOS)("retrouve la forme %s après quatre rotations", (type) => {
    // Arrange
    const formeInitiale = FORMES[type];

    // Act
    const formeApresQuatreRotations = tournerForme(type, 4);

    // Assert
    expect(formeApresQuatreRotations).toEqual(formeInitiale);
  });

  it.each(TYPES_TETROMINOS)("normalise les coordonnées de %s après rotation", (type) => {
    // Arrange
    const rotations = [-5, -1, 0, 1, 2, 3, 4, 5];

    // Act
    const formesTournees = rotations.map((rotation) =>
      tournerForme(type, rotation),
    );

    // Assert
    for (const cellules of formesTournees) {
      expect(cellules).toHaveLength(4);
      expect(new Set(cellules.map(({ colonne, ligne }) => `${colonne},${ligne}`)).size)
        .toBe(4);
      expect(Math.min(...cellules.map(({ colonne }) => colonne))).toBe(0);
      expect(Math.min(...cellules.map(({ ligne }) => ligne))).toBe(0);
    }
  });

  it("fait pivoter les cellules du carré O sans changer son empreinte", () => {
    // Arrange
    const formeInitiale = FORMES.O;

    // Act
    const formeTournee = tournerForme("O", 1);

    // Assert
    expect(formeTournee).toEqual([
      { colonne: 1, ligne: 0 },
      { colonne: 1, ligne: 1 },
      { colonne: 0, ligne: 0 },
      { colonne: 0, ligne: 1 },
    ]);
    expect(formeTournee.map(({ colonne, ligne }) => `${colonne},${ligne}`).sort())
      .toEqual(formeInitiale.map(({ colonne, ligne }) => `${colonne},${ligne}`).sort());
  });
});

describe("tournerFormeAncree", () => {
  it.each(TYPES_TETROMINOS)("place l'ancre de %s en (0, 0)", (type) => {
    // Arrange
    const rotations = [-1, 0, 1, 2, 3, 4];

    // Act
    const formesAncrees = rotations.map((rotation) =>
      tournerFormeAncree(type, rotation),
    );

    // Assert
    for (const cellules of formesAncrees) {
      expect(cellules[0]).toEqual({ colonne: 0, ligne: 0 });
      expect(cellules).toHaveLength(4);
      expect(new Set(cellules.map(({ colonne, ligne }) => `${colonne},${ligne}`)).size)
        .toBe(4);
    }
  });
});

describe("fabriques de tétrominos", () => {
  it("crée un tétromino avec un identifiant, une forme et quatre biomes", () => {
    // Arrange
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    // Act
    const tetromino = creerTetromino();

    // Assert
    expect(tetromino.id).toBeTruthy();
    expect(TYPES_TETROMINOS).toContain(tetromino.type);
    expect(tetromino.biomes).toHaveLength(4);
    expect(tetromino.biomes.every((biome) => biome in BIOMES)).toBe(true);
  });

  it("crée une file de trois tétrominos par défaut avec des identifiants distincts", () => {
    // Arrange
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    // Act
    const tetrominos = creerFileTetrominos();

    // Assert
    expect(tetrominos).toHaveLength(3);
    expect(new Set(tetrominos.map(({ id }) => id)).size).toBe(3);
  });

  it("respecte le nombre demandé pour la file", () => {
    // Arrange
    const nombreTetrominos = 5;
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    // Act
    const tetrominos = creerFileTetrominos(nombreTetrominos);

    // Assert
    expect(tetrominos).toHaveLength(nombreTetrominos);
  });
});