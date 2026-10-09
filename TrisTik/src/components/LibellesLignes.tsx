import type { ReactElement } from 'react';
import { useGrille } from '../context/useGrille.ts';
import { LARGEUR_MINIMALE_LIBELLE_LIGNE_EN_PIXELS } from '../grid/config.ts';
import { calculerPlageVisible, positionYDuBordHautDeLigne } from '../grid/geometrie.ts';
import {
  choisirEcartEntreLibelles,
  formaterNombreAvecSigneMoins,
  moduloPositif,
} from '../grid/labels.ts';
import { styleBandeauLignes, styleLibelleLigne } from '../grid/styles.ts';

// bord de gauche : lignes (chiffres)
export default function LibellesLignes() {
  const { camera, dimensionsZone, caseSurvolee } = useGrille();
  const { premiereLigneVisible, derniereLigneVisible } = calculerPlageVisible(camera, dimensionsZone);
  const ecartEntreLibelles = choisirEcartEntreLibelles(
    camera.tailleCaseEnPixels,
    LARGEUR_MINIMALE_LIBELLE_LIGNE_EN_PIXELS,
  );

  const libelles: ReactElement[] = [];
  for (let numeroLigne = premiereLigneVisible; numeroLigne <= derniereLigneVisible; numeroLigne++) {
    const estLaLigneSurvolee = caseSurvolee?.numeroLigne === numeroLigne;
    const estUnLibelleAAfficher = moduloPositif(numeroLigne, ecartEntreLibelles) === 0;
    if (!estLaLigneSurvolee && !estUnLibelleAAfficher) continue;

    const centreDeLaLigneEnPixels =
      positionYDuBordHautDeLigne(camera, dimensionsZone, numeroLigne) + camera.tailleCaseEnPixels / 2;

    libelles.push(
      <span key={numeroLigne} style={styleLibelleLigne(centreDeLaLigneEnPixels, estLaLigneSurvolee)}>
        {formaterNombreAvecSigneMoins(numeroLigne)}
      </span>,
    );
  }

  return <div style={styleBandeauLignes}>{libelles}</div>;
}