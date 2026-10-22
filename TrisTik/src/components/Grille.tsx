import { useRef } from "react";
import type { ReactNode } from "react";
import { ContexteGrille } from "../context/useGrille.ts";
import { useClavier } from "../hooks/useKeyboard.ts";
import { useDimensions } from "../hooks/useDimensions.ts";
import { useCamera } from "../hooks/useCamera.ts";
import { usePointeur } from "../hooks/usePointer.ts";
import {
  calculerDimensionsZoneGrille,
  trouverCaseSousPointeur
} from "../grid/geometrie.ts";
import { styleConteneurGrille } from "../grid/styles.ts";
import LibellesColonnes from "./LibellesColonnes.tsx";
import LibellesLignes from "./LibellesLignes.tsx";
import ZoneGrille from "./ZoneGrille.tsx";
import InfoCaseSurvolee from "./InfoCaseSurvolee.tsx";

interface ProprietesDeLaGrille {
  // ce qui est affiché dans la zone de grille (positionné grâce à useGrille())
  children?: ReactNode;
}

export default function Grille({ children }: ProprietesDeLaGrille) {
  const conteneurRef = useRef<HTMLDivElement>(null);

  const dimensionsConteneur = useDimensions(conteneurRef);
  const dimensionsZone = calculerDimensionsZoneGrille(dimensionsConteneur);

  const touchesEnfoncees = useClavier();
  const [camera, glisserLaCameraEnPixels] = useCamera(touchesEnfoncees);
  const { positionPointeur, glisseEnCours, proprietesPointeur } = usePointeur(
    glisserLaCameraEnPixels
  );

  const caseSurvolee = trouverCaseSousPointeur(
    camera,
    dimensionsConteneur,
    positionPointeur
  );

  return (
    <ContexteGrille.Provider
      value={{ camera, dimensionsZone, caseSurvolee }}
    >
      <div
        ref={conteneurRef}
        role="region"
        aria-label="Grille interactive"
        style={styleConteneurGrille(glisseEnCours)}
        {...proprietesPointeur}
      >
        <LibellesColonnes />
        <LibellesLignes />
        <ZoneGrille>{children}</ZoneGrille>
      </div>
      <InfoCaseSurvolee />
    </ContexteGrille.Provider>
  );
}
