import { describe, expect, it } from "vitest";
import {
  creerCamera,
  deplacerCameraEnPixels,
  mettreAJourCamera
} from "../../../src/grid/camera.ts";
import {
  calculerDimensionsZoneGrille,
  calculerPlageVisible,
  trouverCaseSousPointeur
} from "../../../src/grid/geometrie.ts";
import {
  choisirEcartEntreLibelles,
  formaterNombreAvecSigneMoins,
  moduloPositif,
  nomDeColonne
} from "../../../src/grid/labels.ts";

describe("camera", () => {
  it("starts centered with the default cell size", () => {
    // Act
    const camera = creerCamera();

    // Assert
    expect(camera).toEqual({
      colonneCentre: 0.5,
      ligneCentre: 0.5,
      tailleCaseEnPixels: 48
    });
  });

  it("keeps the same state when no key is pressed", () => {
    // Arrange
    const camera = creerCamera();

    // Act
    const cameraMiseAJour = mettreAJourCamera(camera, new Set(), 0.1);

    // Assert
    expect(cameraMiseAJour).toBe(camera);
  });

  it("moves with the arrow keys", () => {
    // Arrange
    const camera = creerCamera();
    const touches = new Set(["ArrowRight", "ArrowDown"]);
    const dureeFrame = 0.1;

    // Act
    const cameraMiseAJour = mettreAJourCamera(
      camera,
      touches,
      dureeFrame
    );
    const deplacementEnCases = (700 * dureeFrame) / 48;

    // Assert
    expect(cameraMiseAJour.colonneCentre).toBeCloseTo(
      0.5 + deplacementEnCases
    );
    expect(cameraMiseAJour.ligneCentre).toBeCloseTo(
      0.5 + deplacementEnCases
    );
  });

  it("moves consistently across different frame durations", () => {
    // Arrange
    const camera = creerCamera();
    const touches = new Set(["ArrowRight"]);

    // Act
    const uneFrame = mettreAJourCamera(camera, touches, 0.2);
    const plusieursFrames = [0.05, 0.05, 0.05, 0.05].reduce(
      (cameraActuelle, duree) =>
        mettreAJourCamera(cameraActuelle, touches, duree),
      camera
    );

    // Assert
    expect(plusieursFrames.colonneCentre).toBeCloseTo(
      uneFrame.colonneCentre
    );
  });

  it("zooms with Shift and clamps the maximum cell size", () => {
    // Arrange
    const camera = creerCamera();
    const cameraAuMaximum = { ...camera, tailleCaseEnPixels: 120 };
    const cameraAuMinimum = { ...camera, tailleCaseEnPixels: 16 };

    // Act
    const cameraZoomee = mettreAJourCamera(
      camera,
      new Set(["Shift", "ArrowUp"]),
      0.5
    );
    const cameraDezoomee = mettreAJourCamera(
      camera,
      new Set(["Shift", "ArrowDown"]),
      0.5
    );
    const cameraToujoursAuMaximum = mettreAJourCamera(
      cameraAuMaximum,
      new Set(["Shift", "ArrowUp"]),
      0.1
    );
    const cameraToujoursAuMinimum = mettreAJourCamera(
      cameraAuMinimum,
      new Set(["Shift", "ArrowDown"]),
      0.1
    );

    // Assert
    expect(cameraZoomee.tailleCaseEnPixels).toBeCloseTo(48 * Math.sqrt(2));
    expect(cameraZoomee.ligneCentre).toBe(camera.ligneCentre);
    expect(cameraDezoomee.tailleCaseEnPixels).toBeCloseTo(
      48 / Math.sqrt(2)
    );
    expect(cameraDezoomee.ligneCentre).toBe(camera.ligneCentre);
    expect(cameraToujoursAuMaximum).toBe(cameraAuMaximum);
    expect(cameraToujoursAuMinimum).toBe(cameraAuMinimum);
  });

  it("moves opposite to a pointer drag", () => {
    // Arrange
    const camera = creerCamera();

    // Act
    const cameraDeplacee = deplacerCameraEnPixels(camera, 48, -24);

    // Assert
    expect(cameraDeplacee.colonneCentre).toBeCloseTo(-0.5);
    expect(cameraDeplacee.ligneCentre).toBeCloseTo(1);
  });
});

describe("geometry", () => {
  it("reserves space for row and column labels", () => {
    // Arrange
    const dimensionsConteneur = { largeur: 228, hauteur: 128 };

    // Act
    const dimensionsZone = calculerDimensionsZoneGrille(dimensionsConteneur);

    // Assert
    expect(dimensionsZone).toEqual({
      largeur: 200,
      hauteur: 100
    });
  });

  it("calculates the visible range around the camera", () => {
    // Arrange
    const camera = creerCamera();
    const dimensionsZone = { largeur: 200, hauteur: 100 };

    // Act
    const plageVisible = calculerPlageVisible(camera, dimensionsZone);

    // Assert
    expect(plageVisible).toEqual({
      premiereColonneVisible: -2,
      derniereColonneVisible: 3,
      premiereLigneVisible: -1,
      derniereLigneVisible: 2
    });
  });

  it("finds the cell under the pointer and ignores the label area", () => {
    // Arrange
    const dimensionsConteneur = { largeur: 228, hauteur: 128 };
    const positionDansLaGrille = { x: 128, y: 78 };
    const positionSurLesLibelles = { x: 56, y: 30 };
    const positionHorsGrille = { x: 10, y: 78 };

    // Act
    const caseDansLaGrille = trouverCaseSousPointeur(
      creerCamera(),
      dimensionsConteneur,
      positionDansLaGrille
    );
    const caseSousLesLibelles = trouverCaseSousPointeur(
      creerCamera(),
      dimensionsConteneur,
      positionSurLesLibelles
    );
    const caseHorsGrille = trouverCaseSousPointeur(
      creerCamera(),
      dimensionsConteneur,
      positionHorsGrille
    );

    // Assert
    expect(caseDansLaGrille).toEqual({
      numeroColonne: 0,
      numeroLigne: 0
    });
    expect(caseSousLesLibelles).toEqual({
      numeroColonne: -1,
      numeroLigne: -1
    });
    expect(caseHorsGrille).toBeNull();
  });
});

describe("labels", () => {
  it("converts positive and negative column numbers to letters", () => {
    // Act
    const nomsDeColonnes = [
      nomDeColonne(0),
      nomDeColonne(25),
      nomDeColonne(26),
      nomDeColonne(-1)
    ];

    // Assert
    expect(nomsDeColonnes).toEqual(["A", "Z", "AA", "−A"]);
  });

  it("formats negative row numbers", () => {
    // Act
    const ligneNegative = formaterNombreAvecSigneMoins(-12);
    const lignePositive = formaterNombreAvecSigneMoins(12);

    // Assert
    expect(ligneNegative).toBe("−12");
    expect(lignePositive).toBe("12");
  });

  it("keeps label spacing positive and adapts it to the zoom level", () => {
    // Act
    const restePositif = moduloPositif(-1, 5);
    const ecartAuZoomNormal = choisirEcartEntreLibelles(48, 44);
    const ecartAuZoomEloigne = choisirEcartEntreLibelles(16, 44);

    // Assert
    expect(restePositif).toBe(4);
    expect(ecartAuZoomNormal).toBe(1);
    expect(ecartAuZoomEloigne).toBe(5);
  });
});
