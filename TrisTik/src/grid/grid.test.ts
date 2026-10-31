import { describe, expect, it } from "vitest";
import {
  creerCamera,
  deplacerCameraEnPixels,
  mettreAJourCamera
} from "./camera.ts";
import {
  calculerDimensionsZoneGrille,
  calculerPlageVisible,
  trouverCaseSousPointeur
} from "./geometrie.ts";
import {
  choisirEcartEntreLibelles,
  formaterNombreAvecSigneMoins,
  moduloPositif,
  nomDeColonne
} from "./labels.ts";

describe("camera", () => {
  it("starts centered with the default cell size", () => {
    expect(creerCamera()).toEqual({
      colonneCentre: 0.5,
      ligneCentre: 0.5,
      tailleCaseEnPixels: 48
    });
  });

  it("keeps the same state when no key is pressed", () => {
    const camera = creerCamera();

    expect(mettreAJourCamera(camera, new Set(), 0.1)).toBe(camera);
  });

  it("moves with the arrow keys", () => {
    const camera = creerCamera();
    const cameraMiseAJour = mettreAJourCamera(
      camera,
      new Set(["ArrowRight", "ArrowDown"]),
      0.1
    );
    const deplacementEnCases = (700 * 0.1) / 48;

    expect(cameraMiseAJour.colonneCentre).toBeCloseTo(
      0.5 + deplacementEnCases
    );
    expect(cameraMiseAJour.ligneCentre).toBeCloseTo(
      0.5 + deplacementEnCases
    );
  });

  it("moves consistently across different frame durations", () => {
    const camera = creerCamera();
    const touches = new Set(["ArrowRight"]);
    const uneFrame = mettreAJourCamera(camera, touches, 0.2);
    const plusieursFrames = [0.05, 0.05, 0.05, 0.05].reduce(
      (cameraActuelle, duree) =>
        mettreAJourCamera(cameraActuelle, touches, duree),
      camera
    );

    expect(plusieursFrames.colonneCentre).toBeCloseTo(
      uneFrame.colonneCentre
    );
  });

  it("zooms with Shift and clamps the maximum cell size", () => {
    const camera = creerCamera();
    const cameraZoomee = mettreAJourCamera(
      camera,
      new Set(["Shift", "ArrowUp"]),
      0.5
    );
    const cameraAuMaximum = { ...camera, tailleCaseEnPixels: 120 };

    expect(cameraZoomee.tailleCaseEnPixels).toBeCloseTo(48 * Math.sqrt(2));
    expect(cameraZoomee.ligneCentre).toBe(camera.ligneCentre);

    const cameraDezoomee = mettreAJourCamera(
      camera,
      new Set(["Shift", "ArrowDown"]),
      0.5
    );
    expect(cameraDezoomee.tailleCaseEnPixels).toBeCloseTo(
      48 / Math.sqrt(2)
    );
    expect(cameraDezoomee.ligneCentre).toBe(camera.ligneCentre);

    expect(
      mettreAJourCamera(
        cameraAuMaximum,
        new Set(["Shift", "ArrowUp"]),
        0.1
      )
    ).toBe(cameraAuMaximum);

    const cameraAuMinimum = { ...camera, tailleCaseEnPixels: 16 };
    expect(
      mettreAJourCamera(
        cameraAuMinimum,
        new Set(["Shift", "ArrowDown"]),
        0.1
      )
    ).toBe(cameraAuMinimum);
  });

  it("moves opposite to a pointer drag", () => {
    const camera = creerCamera();
    const cameraDeplacee = deplacerCameraEnPixels(camera, 48, -24);

    expect(cameraDeplacee.colonneCentre).toBeCloseTo(-0.5);
    expect(cameraDeplacee.ligneCentre).toBeCloseTo(1);
  });
});

describe("geometry", () => {
  it("reserves space for row and column labels", () => {
    expect(
      calculerDimensionsZoneGrille({ largeur: 228, hauteur: 128 })
    ).toEqual({
      largeur: 200,
      hauteur: 100
    });
  });

  it("calculates the visible range around the camera", () => {
    expect(
      calculerPlageVisible(creerCamera(), { largeur: 200, hauteur: 100 })
    ).toEqual({
      premiereColonneVisible: -2,
      derniereColonneVisible: 3,
      premiereLigneVisible: -1,
      derniereLigneVisible: 2
    });
  });

  it("finds the cell under the pointer and ignores the label area", () => {
    const dimensionsConteneur = { largeur: 228, hauteur: 128 };

    expect(
      trouverCaseSousPointeur(creerCamera(), dimensionsConteneur, {
        x: 128,
        y: 78
      })
    ).toEqual({
      numeroColonne: 0,
      numeroLigne: 0
    });
    expect(
      trouverCaseSousPointeur(creerCamera(), dimensionsConteneur, {
        x: 56,
        y: 30
      })
    ).toEqual({
      numeroColonne: -1,
      numeroLigne: -1
    });
    expect(
      trouverCaseSousPointeur(creerCamera(), dimensionsConteneur, {
        x: 10,
        y: 78
      })
    ).toBeNull();
  });
});

describe("labels", () => {
  it("converts positive and negative column numbers to letters", () => {
    expect([
      nomDeColonne(0),
      nomDeColonne(25),
      nomDeColonne(26),
      nomDeColonne(-1)
    ]).toEqual(["A", "Z", "AA", "−A"]);
  });

  it("formats negative row numbers", () => {
    expect(formaterNombreAvecSigneMoins(-12)).toBe("−12");
    expect(formaterNombreAvecSigneMoins(12)).toBe("12");
  });

  it("keeps label spacing positive and adapts it to the zoom level", () => {
    expect(moduloPositif(-1, 5)).toBe(4);
    expect(choisirEcartEntreLibelles(48, 44)).toBe(1);
    expect(choisirEcartEntreLibelles(16, 44)).toBe(5);
  });
});
