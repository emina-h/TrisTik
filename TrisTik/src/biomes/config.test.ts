import { afterEach, describe, expect, it, vi } from "vitest";
import { BIOMES, genererBiomesTetromino } from "./config.ts";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("genererBiomesTetromino", () => {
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

  it.each([
    { tirageNombre: 0.149, nombreBiomes: 1 },
    { tirageNombre: 0.15, nombreBiomes: 2 },
    { tirageNombre: 0.599, nombreBiomes: 2 },
    { tirageNombre: 0.6, nombreBiomes: 3 },
    { tirageNombre: 0.849, nombreBiomes: 3 },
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

  it.each([
    { biome: "noir", tiragePondere: 0.0875 },
    { biome: "rouge", tiragePondere: 0.325 },
    { biome: "vert", tiragePondere: 0.625 },
    { biome: "jaune", tiragePondere: 0.8625 },
    { biome: "bleu", tiragePondere: 0.975 },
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
});