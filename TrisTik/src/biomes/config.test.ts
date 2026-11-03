import { afterEach, describe, expect, it, vi } from "vitest";
import { BIOMES, genererBiomesTetromino } from "./config.ts";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("genererBiomesTetromino", () => {
  // Vérifie que le tirage produit toujours quatre cases avec exactement le nombre de biomes demandé.
  it.each([
    { nombreBiomes: 1, tirageNombre: 0.1 },
    { nombreBiomes: 2, tirageNombre: 0.3 },
    { nombreBiomes: 3, tirageNombre: 0.7 },
    { nombreBiomes: 4, tirageNombre: 0.9 },
  ])("inclut chacun des $nombreBiomes biomes tirés", ({ nombreBiomes, tirageNombre }) => {
      // Arrange
      vi.spyOn(Math, "random")
        .mockReturnValueOnce(tirageNombre)
        .mockReturnValue(0.5);

      // Act
      const biomes = genererBiomesTetromino();

      // Assert
      expect(biomes).toHaveLength(4);
      expect(new Set(biomes).size).toBe(nombreBiomes);
      expect(biomes.every((biome) => biome in BIOMES)).toBe(true);
  });

  // Vérifie les deux côtés de chaque seuil : juste avant, l'ancien nombre s'applique ; au seuil, le suivant s'applique.
  it.each([
    { tirageNombre: 0.149999, nombreBiomes: 1 },
    { tirageNombre: 0.15, nombreBiomes: 2 },
    { tirageNombre: 0.599999, nombreBiomes: 2 },
    { tirageNombre: 0.6, nombreBiomes: 3 },
    { tirageNombre: 0.849999, nombreBiomes: 3 },
    { tirageNombre: 0.85, nombreBiomes: 4 },
  ])(
    "respecte le seuil de tirage $tirageNombre",
    ({ tirageNombre, nombreBiomes }) => {
      // Arrange
      vi.spyOn(Math, "random")
        .mockReturnValueOnce(tirageNombre)
        .mockReturnValue(0.5);

      // Act
      const biomes = genererBiomesTetromino();

      // Assert
      expect(new Set(biomes).size).toBe(nombreBiomes);
    },
  );

  // Vérifie que les intervalles des poids initiaux sont semi-ouverts : une frontière exacte appartient au biome suivant.
  it.each([
    { biome: "noir", tiragePondere: 0 },
    { biome: "noir", tiragePondere: 0.174999 },
    { biome: "rouge", tiragePondere: 0.175 },
    { biome: "rouge", tiragePondere: 0.474999 },
    { biome: "vert", tiragePondere: 0.475 },
    { biome: "vert", tiragePondere: 0.774999 },
    { biome: "jaune", tiragePondere: 0.775 },
    { biome: "jaune", tiragePondere: 0.949999 },
    { biome: "bleu", tiragePondere: 0.95 },
  ])(
    "sélectionne $biome lorsque le tirage pondéré tombe dans son intervalle",
    ({ biome, tiragePondere }) => {
      // Arrange
      vi.spyOn(Math, "random")
        .mockReturnValueOnce(0.1)
        .mockReturnValueOnce(tiragePondere)
        .mockReturnValue(0.5);

      // Act
      const biomes = genererBiomesTetromino();

      // Assert
      expect(biomes).toEqual(Array(4).fill(biome));
    },
  );

  // Vérifie que le tirage suivant est renormalisé sur les poids disponibles : après Rouge, Noir représente 17,5 / 70 = 25 %.
  it.each([
    { tiragePondere: 0.249999, biomeAttendu: "noir" },
    { tiragePondere: 0.25, biomeAttendu: "vert" },
  ])(
    "renormalise les poids restants après le retrait de rouge ($tiragePondere)",
    ({ tiragePondere, biomeAttendu }) => {
      // Arrange
      vi.spyOn(Math, "random")
        .mockReturnValueOnce(0.3)
        .mockReturnValueOnce(0.3)
        .mockReturnValueOnce(tiragePondere)
        .mockReturnValue(0.5);

      // Act
      const biomes = genererBiomesTetromino();

      // Assert
      expect(new Set(biomes)).toEqual(new Set(["rouge", biomeAttendu]));
    },
  );
});