import { describe, expect, it } from "vitest";
import { BIOMES, type Biome } from "../src/biomes/config.ts";
import { creerTetromino } from "../src/tetrominos/config.ts";

describe("statistiques de génération", () => {
    it("répartit 10 000 tirages par nombre de types et par couleur de biome", () => {
      // Arrange
      const nombreTirages = 10_000;
      const biomes = Object.keys(BIOMES) as Biome[];
      const parNombreDeTypes: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
      const parBiome: Record<string, number> = Object.fromEntries(
        biomes.map((biome) => [biome, 0]),
      );
  
      // Act
      for (let tirage = 0; tirage < nombreTirages; tirage++) {
        const tetromino = creerTetromino();
        const biomesDistincts = new Set(tetromino.biomes);
  
        parNombreDeTypes[biomesDistincts.size] += 1;
  
        // Un biome est compté une seule fois par pièce, même s'il occupe plusieurs cases.
        for (const biome of biomesDistincts) {
          parBiome[biome] += 1;
        }
      }
  
      const totalBiomesDistincts =
        parNombreDeTypes[1] * 1 +
        parNombreDeTypes[2] * 2 +
        parNombreDeTypes[3] * 3 +
        parNombreDeTypes[4] * 4;
  
      const lignes = [
        `pièce avec 1 type : ${parNombreDeTypes[1]}`,
        `pièce avec 2 types : ${parNombreDeTypes[2]}`,
        `pièce avec 3 types : ${parNombreDeTypes[3]}`,
        `pièce avec 4 types : ${parNombreDeTypes[4]}`,
        ...biomes.map((biome) => {
          const pourcentage = ((parBiome[biome] / totalBiomesDistincts) * 100).toFixed(1);
          return `couleur ${BIOMES[biome].nom.toLowerCase()} : ${parBiome[biome]} (${pourcentage} %)`;
        }),
        `total biomes distincts : ${totalBiomesDistincts}`,
      ];
      console.log(lignes.join("\n"));
  
      // Assert
      const totalPieces = Object.values(parNombreDeTypes).reduce(
        (somme, valeur) => somme + valeur,
        0,
      );
      const totalCouleurs = Object.values(parBiome).reduce(
        (somme, valeur) => somme + valeur,
        0,
      );
      expect(totalPieces).toBe(nombreTirages);
      expect(totalCouleurs).toBe(totalBiomesDistincts);
    });
  });