import { MARGE_LIBELLES_EN_PIXELS } from './config.ts';
import type { Camera, CaseDeGrille, Dimensions, PlageVisible, PositionEnPixels } from './types.tsx';

// dimensions de la zone des cases (le conteneur moins la marge des libellés)
export const calculerDimensionsZoneGrille = (dimensionsConteneur: Dimensions): Dimensions => ({
  largeur: Math.max(0, dimensionsConteneur.largeur - MARGE_LIBELLES_EN_PIXELS),
  hauteur: Math.max(0, dimensionsConteneur.hauteur - MARGE_LIBELLES_EN_PIXELS),
});

// position (dans la zone de grille) du bord gauche d'une colonne
export const positionXDuBordGaucheDeColonne = (
  camera: Camera,
  dimensionsZone: Dimensions,
  numeroColonne: number,
): number =>
  dimensionsZone.largeur / 2 + (numeroColonne - camera.colonneCentre) * camera.tailleCaseEnPixels;

// position (dans la zone de grille) du bord haut d'une ligne
export const positionYDuBordHautDeLigne = (
  camera: Camera,
  dimensionsZone: Dimensions,
  numeroLigne: number,
): number =>
  dimensionsZone.hauteur / 2 + (numeroLigne - camera.ligneCentre) * camera.tailleCaseEnPixels;

// numéros des premières et dernières colonnes / lignes affichées à l'écran
export function calculerPlageVisible(camera: Camera, dimensionsZone: Dimensions): PlageVisible {
  const demiLargeurEnCases = dimensionsZone.largeur / 2 / camera.tailleCaseEnPixels;
  const demiHauteurEnCases = dimensionsZone.hauteur / 2 / camera.tailleCaseEnPixels;
  return {
    premiereColonneVisible: Math.floor(camera.colonneCentre - demiLargeurEnCases),
    derniereColonneVisible: Math.ceil(camera.colonneCentre + demiLargeurEnCases),
    premiereLigneVisible: Math.floor(camera.ligneCentre - demiHauteurEnCases),
    derniereLigneVisible: Math.ceil(camera.ligneCentre + demiHauteurEnCases),
  };
}

// case située sous la position du pointeur (position relative au conteneur), ou null
export function trouverCaseSousPointeur(
  camera: Camera,
  dimensionsConteneur: Dimensions,
  positionPointeur: PositionEnPixels | null,
): CaseDeGrille | null {
  if (!positionPointeur) return null;

  const dimensionsZone = calculerDimensionsZoneGrille(dimensionsConteneur);
  const positionXDansLaZone = positionPointeur.x - MARGE_LIBELLES_EN_PIXELS;
  const positionYDansLaZone = positionPointeur.y - MARGE_LIBELLES_EN_PIXELS;

  const pointeurHorsDeLaZone =
    positionXDansLaZone < 0 ||
    positionYDansLaZone < 0 ||
    positionXDansLaZone > dimensionsZone.largeur ||
    positionYDansLaZone > dimensionsZone.hauteur;
  if (pointeurHorsDeLaZone) return null;

  return {
    numeroColonne: Math.floor(
      camera.colonneCentre +
        (positionXDansLaZone - dimensionsZone.largeur / 2) / camera.tailleCaseEnPixels,
    ),
    numeroLigne: Math.floor(
      camera.ligneCentre +
        (positionYDansLaZone - dimensionsZone.hauteur / 2) / camera.tailleCaseEnPixels,
    ),
  };
}