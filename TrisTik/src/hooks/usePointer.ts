import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { PositionEnPixels } from '../grid/types.tsx';

// position du pointeur (relative à l'élément) + glisser pour déplacer la caméra
// renvoie { positionPointeur, glisseEnCours, proprietesPointeur } ;
// proprietesPointeur est à étaler sur l'élément : <div {...proprietesPointeur} />
export function usePointeur(
  quandLaGrilleEstGlissee: (deplacementHorizontalEnPixels: number, deplacementVerticalEnPixels: number) => void,
) {
  const [positionPointeur, setPositionPointeur] = useState<PositionEnPixels | null>(null);
  const [glisseEnCours, setGlisseEnCours] = useState(false);
  const dernierePositionDeGlisse = useRef<PositionEnPixels | null>(null);

  const calculerPositionDansElement = (evenement: PointerEvent<HTMLElement>): PositionEnPixels => {
    const rectangleDeLElement = evenement.currentTarget.getBoundingClientRect();
    return {
      x: evenement.clientX - rectangleDeLElement.left,
      y: evenement.clientY - rectangleDeLElement.top,
    };
  };

  const terminerLeGlisse = () => {
    dernierePositionDeGlisse.current = null;
    setGlisseEnCours(false);
  };

  const proprietesPointeur = {
    onPointerDown: (evenement: PointerEvent<HTMLElement>) => {
      dernierePositionDeGlisse.current = { x: evenement.clientX, y: evenement.clientY };
      evenement.currentTarget.setPointerCapture(evenement.pointerId);
      setGlisseEnCours(true);
    },

    onPointerMove: (evenement: PointerEvent<HTMLElement>) => {
      setPositionPointeur(calculerPositionDansElement(evenement));

      const dernierePosition = dernierePositionDeGlisse.current;
      if (!dernierePosition) return;

      quandLaGrilleEstGlissee(evenement.clientX - dernierePosition.x, evenement.clientY - dernierePosition.y);
      dernierePositionDeGlisse.current = { x: evenement.clientX, y: evenement.clientY };
    },

    onPointerUp: terminerLeGlisse,
    onPointerCancel: terminerLeGlisse,

    onPointerLeave: () => {
      if (!dernierePositionDeGlisse.current) setPositionPointeur(null);
    },
  };

  return { positionPointeur, glisseEnCours, proprietesPointeur };
}