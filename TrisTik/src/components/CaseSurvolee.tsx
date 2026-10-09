import { useGrille } from '../context/useGrille.ts';
import { positionXDuBordGaucheDeColonne, positionYDuBordHautDeLigne } from '../grid/geometrie.ts';
import { styleCaseSurvolee } from '../grid/styles.ts';

export default function CaseSurvolee() {
  const { camera, dimensionsZone, caseSurvolee } = useGrille();
  if (!caseSurvolee) return null;

  return (
    <div
      style={styleCaseSurvolee(
        positionXDuBordGaucheDeColonne(camera, dimensionsZone, caseSurvolee.numeroColonne),
        positionYDuBordHautDeLigne(camera, dimensionsZone, caseSurvolee.numeroLigne),
        camera.tailleCaseEnPixels,
      )}
    />
  );
}