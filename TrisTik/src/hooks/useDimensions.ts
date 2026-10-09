import { useEffect, useState } from 'react';
import type { Dimensions } from '../grid/types.tsx';

// largeur et hauteur d'un élément, mises à jour quand la fenêtre est redimensionnée
export function useDimensions(referenceElement: { current: HTMLElement | null }): Dimensions {
  const [dimensions, setDimensions] = useState<Dimensions>({ largeur: 0, hauteur: 0 });

  useEffect(() => {
    const element = referenceElement.current;
    if (!element) return;

    const mesurerElement = () => {
      setDimensions({ largeur: element.clientWidth, hauteur: element.clientHeight });
    };

    const observateurDeRedimensionnement = new ResizeObserver(mesurerElement);
    observateurDeRedimensionnement.observe(element);
    mesurerElement();

    return () => observateurDeRedimensionnement.disconnect();
  }, [referenceElement]);

  return dimensions;
}