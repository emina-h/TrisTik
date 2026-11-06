import { useGrille } from "../context/useGrille.ts";
import {
  positionXDuBordGaucheDeColonne,
  positionYDuBordHautDeLigne,
} from "../grid/geometrie.ts";
import type { Route } from "../routes/route.ts";

interface ProprietesRoutesAffichees {
  routes: Route[];
}

const COULEUR_ROUTE = "#9c27b0";

/**
 * Cases traversées teintées en violet + trait pointillé avec flèche
 * entre les deux régions (comme sur le schéma).
 */
export default function RoutesAffichees({
  routes,
}: ProprietesRoutesAffichees) {
  const { camera, dimensionsZone } = useGrille();
  const taille = camera.tailleCaseEnPixels;

  const centreX = (colonne: number) =>
    positionXDuBordGaucheDeColonne(camera, dimensionsZone, colonne) +
    taille / 2;
  const centreY = (ligne: number) =>
    positionYDuBordHautDeLigne(camera, dimensionsZone, ligne) +
    taille / 2;

  return (
    <>
      {routes.flatMap((route) =>
        route.cases.map((c) => (
          <div
            key={`route-${route.de}-${route.vers}-${c.colonne},${c.ligne}`}
            data-testid="route-case"
            title="Route"
            style={{
              position: "absolute",
              left: positionXDuBordGaucheDeColonne(
                camera,
                dimensionsZone,
                c.colonne,
              ),
              top: positionYDuBordHautDeLigne(
                camera,
                dimensionsZone,
                c.ligne,
              ),
              width: taille,
              height: taille,
              boxSizing: "border-box",
              background: "rgba(156, 39, 176, 0.22)",
              pointerEvents: "none",
              zIndex: 3,
            }}
          />
        )),
      )}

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
        <defs>
          <marker
            id="pointe-route"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill={COULEUR_ROUTE} />
          </marker>
        </defs>

        {routes.map((route) => (
          <polyline
            key={`trace-${route.de}-${route.vers}`}
            data-testid="route-trace"
            fill="none"
            stroke={COULEUR_ROUTE}
            strokeWidth={Math.max(2, taille / 16)}
            strokeDasharray={`${taille / 6} ${taille / 8}`}
            strokeLinecap="round"
            strokeLinejoin="round"
            markerEnd="url(#pointe-route)"
            points={route.trace
              .map((c) => `${centreX(c.colonne)},${centreY(c.ligne)}`)
              .join(" ")}
          />
        ))}
      </svg>
    </>
  );
}