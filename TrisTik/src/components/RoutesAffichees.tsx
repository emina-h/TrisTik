
import { useGrille } from "../context/useGrille.ts";
import {
  positionXDuBordGaucheDeColonne,
  positionYDuBordHautDeLigne,
} from "../grid/geometrie.ts";
import type { Route } from "../routes/route.ts";

interface ProprietesRoutesAffichees {
  routes: Route[];
}

const COULEUR_CHAUSSEE = "#424242";
const COULEUR_BORDURE = "#9e9e9e";
const COULEUR_MARQUAGE = "#ffffff";

export default function RoutesAffichees({
  routes,
}: ProprietesRoutesAffichees) {
  const { camera, dimensionsZone } = useGrille();
  const taille = camera.tailleCaseEnPixels;

  const centreX = (colonne: number) =>
    positionXDuBordGaucheDeColonne(
      camera,
      dimensionsZone,
      colonne,
    ) + taille / 2;

  const centreY = (ligne: number) =>
    positionYDuBordHautDeLigne(
      camera,
      dimensionsZone,
      ligne,
    ) + taille / 2;

  const largeurRoute = Math.max(5, taille * 0.55);
  const largeurMarquage = Math.max(1, taille * 0.035);

  return (
    <svg
      aria-hidden="true"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 4,
      }}
    >
      {routes.map((route) => {
        const points = route.trace
          .map(
            (caseRoute) =>
              `${centreX(caseRoute.colonne)},${centreY(caseRoute.ligne)}`,
          )
          .join(" ");

        const identifiant =
          `route-${route.de}-${route.vers}`;

        return (
          <g key={identifiant}>
            {/* Bordure extérieure */}
            <polyline
              data-testid="route-bordure"
              points={points}
              fill="none"
              stroke={COULEUR_BORDURE}
              strokeWidth={largeurRoute + 4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Chaussée */}
            <polyline
              data-testid="route-trace"
              points={points}
              fill="none"
              stroke={COULEUR_CHAUSSEE}
              strokeWidth={largeurRoute}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Marquage central */}
            <polyline
              data-testid="route-marquage"
              points={points}
              fill="none"
              stroke={COULEUR_MARQUAGE}
              strokeWidth={largeurMarquage}
              strokeDasharray={`${taille * 0.18} ${taille * 0.16}`}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </svg>
  );
}
