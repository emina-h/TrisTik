import { useCallback, useEffect, useState } from 'react';
import { creerCamera, mettreAJourCamera, deplacerCameraEnPixels } from '../grid/camera.ts';
import type { Camera } from '../grid/types.ts';

// état de la caméra, mis à jour à chaque image selon les touches enfoncées
// renvoie [camera, glisserLaCameraEnPixels]
export function useCamera(touchesEnfoncees: { current: ReadonlySet<string> }) {
  const [camera, setCamera] = useState<Camera>(creerCamera);

  // boucle d'animation : déplacement et zoom fluides tant qu'une touche est maintenue
  useEffect(() => {
    let identifiantDeLAnimation = 0;
    let instantDeLImagePrecedente = performance.now();

    const avancerUneImage = (instantActuel: number) => {
      const dureeEnSecondes = Math.min((instantActuel - instantDeLImagePrecedente) / 1000, 0.05);
      instantDeLImagePrecedente = instantActuel;

      setCamera((cameraActuelle) =>
        mettreAJourCamera(cameraActuelle, touchesEnfoncees.current, dureeEnSecondes),
      );
      identifiantDeLAnimation = requestAnimationFrame(avancerUneImage);
    };
    identifiantDeLAnimation = requestAnimationFrame(avancerUneImage);

    return () => cancelAnimationFrame(identifiantDeLAnimation);
  }, [touchesEnfoncees]);

  const glisserLaCameraEnPixels = useCallback(
    (deplacementHorizontalEnPixels: number, deplacementVerticalEnPixels: number) => {
      setCamera((cameraActuelle) =>
        deplacerCameraEnPixels(cameraActuelle, deplacementHorizontalEnPixels, deplacementVerticalEnPixels),
      );
    },
    [],
  );

  return [camera, glisserLaCameraEnPixels] as const;
}