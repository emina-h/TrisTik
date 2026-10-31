import { useMemo } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { useGrille } from '../context/useGrille.ts';
import {
  calculerPlageVisible,
  positionXDuBordGaucheDeColonne,
  positionYDuBordHautDeLigne,
} from '../grid/geometrie.ts';
import { styleZoneGrille, stylePlanDeGrille } from '../grid/styles.ts';
import Case from './Case.tsx';
import CaseSurvolee from './CaseSurvolee.tsx';

interface ProprietesDeLaZoneGrille {
  children?: ReactNode;
}

export default function ZoneGrille({ children }: ProprietesDeLaZoneGrille) {
  const { camera, dimensionsZone } = useGrille();
  const {
    premiereColonneVisible,
    derniereColonneVisible,
    premiereLigneVisible,
    derniereLigneVisible,
  } = calculerPlageVisible(camera, dimensionsZone);

  // les cases ne sont recréées que lorsque la plage visible change (pas à chaque image)
  const casesVisibles = useMemo(() => {
    const cases: ReactElement[] = [];
    for (let numeroLigne = premiereLigneVisible; numeroLigne <= derniereLigneVisible; numeroLigne++) {
      for (
        let numeroColonne = premiereColonneVisible;
        numeroColonne <= derniereColonneVisible;
        numeroColonne++
      ) {
        cases.push(
          <Case
            key={`${numeroColonne},${numeroLigne}`}
            numeroColonne={numeroColonne}
            numeroLigne={numeroLigne}
          />,
        );
      }
    }
    return cases;
  }, [premiereColonneVisible, derniereColonneVisible, premiereLigneVisible, derniereLigneVisible]);

  // le plan est décalé pour que la case (0, 0) soit au bon endroit à l'écran
  const decalageDuPlanXEnPixels = positionXDuBordGaucheDeColonne(camera, dimensionsZone, 0);
  const decalageDuPlanYEnPixels = positionYDuBordHautDeLigne(camera, dimensionsZone, 0);

  return (
    <div data-testid="grid-surface" style={styleZoneGrille(camera.tailleCaseEnPixels)}>
      <div style={stylePlanDeGrille(decalageDuPlanXEnPixels, decalageDuPlanYEnPixels)}>
        {casesVisibles}
      </div>
      <CaseSurvolee />
      {children}
    </div>
  );
}