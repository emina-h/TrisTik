import {
  TAILLE_CASE_DEPART_EN_PIXELS,
  TAILLE_CASE_MINIMALE_EN_PIXELS,
  TAILLE_CASE_MAXIMALE_EN_PIXELS,
  VITESSE_DEPLACEMENT_EN_PIXELS_PAR_SECONDE,
  VITESSE_ZOOM_FACTEUR_PAR_SECONDE,
} from './config.ts';
import type { Camera } from './types.ts';

export const creerCamera = (): Camera => ({
  colonneCentre: 0.5,
  ligneCentre: 0.5,
  tailleCaseEnPixels: TAILLE_CASE_DEPART_EN_PIXELS,
});

// renvoie la nouvelle caméra après `dureeEnSecondes` de touches enfoncées
// (renvoie la même caméra si rien n'a bougé : React ne refait alors aucun rendu)
export function mettreAJourCamera(
  camera: Camera,
  touchesEnfoncees: ReadonlySet<string>,
  dureeEnSecondes: number,
): Camera {
  const deplacementEnCases =
    (VITESSE_DEPLACEMENT_EN_PIXELS_PAR_SECONDE * dureeEnSecondes) / camera.tailleCaseEnPixels;

  let { colonneCentre, ligneCentre, tailleCaseEnPixels } = camera;

  if (touchesEnfoncees.has('ArrowLeft')) colonneCentre -= deplacementEnCases;
  if (touchesEnfoncees.has('ArrowRight')) colonneCentre += deplacementEnCases;

  if (touchesEnfoncees.has('Shift')) {
    // Shift + ↑ / ↓ : zoom / dézoom
    let sensDuZoom = 0;
    if (touchesEnfoncees.has('ArrowUp')) sensDuZoom += 1;
    if (touchesEnfoncees.has('ArrowDown')) sensDuZoom -= 1;

    if (sensDuZoom !== 0) {
      const nouvelleTailleCase =
        tailleCaseEnPixels * Math.pow(VITESSE_ZOOM_FACTEUR_PAR_SECONDE, sensDuZoom * dureeEnSecondes);
      tailleCaseEnPixels = Math.min(
        TAILLE_CASE_MAXIMALE_EN_PIXELS,
        Math.max(TAILLE_CASE_MINIMALE_EN_PIXELS, nouvelleTailleCase),
      );
    }
  } else {
    if (touchesEnfoncees.has('ArrowUp')) ligneCentre -= deplacementEnCases;
    if (touchesEnfoncees.has('ArrowDown')) ligneCentre += deplacementEnCases;
  }

  const laCameraAChange =
    colonneCentre !== camera.colonneCentre ||
    ligneCentre !== camera.ligneCentre ||
    tailleCaseEnPixels !== camera.tailleCaseEnPixels;

  return laCameraAChange ? { colonneCentre, ligneCentre, tailleCaseEnPixels } : camera;
}

// déplacement de la caméra en pixels (glisser à la souris)
export function deplacerCameraEnPixels(
  camera: Camera,
  deplacementHorizontalEnPixels: number,
  deplacementVerticalEnPixels: number,
): Camera {
  return {
    ...camera,
    colonneCentre: camera.colonneCentre - deplacementHorizontalEnPixels / camera.tailleCaseEnPixels,
    ligneCentre: camera.ligneCentre - deplacementVerticalEnPixels / camera.tailleCaseEnPixels,
  };
}