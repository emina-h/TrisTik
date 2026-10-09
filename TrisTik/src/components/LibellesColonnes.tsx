import type { ReactElement } from 'react';
import { useGrille } from '../context/useGrille.ts';
import { LARGEUR_MINIMALE_LIBELLE_COLONNE_EN_PIXELS } from '../grid/config.ts';
import { calculerPlageVisible, positionXDuBordGaucheDeColonne } from '../grid/geometrie.ts';
import { choisirEcartEntreLibelles, moduloPositif, nomDeColonne } from '../grid/labels.ts';
import { styleBandeauColonnes, styleLibelleColonne } from '../grid/styles.ts';

// bord du haut : colonnes (lettres)
export default function LibellesColonnes() {
  const { camera, dimensionsZone, caseSurvolee } = useGrille();
  const { premiereColonneVisible, derniereColonneVisible } = calculerPlageVisible(camera, dimensionsZone);
  const ecartEntreLibelles = choisirEcartEntreLibelles(
    camera.tailleCaseEnPixels,
    LARGEUR_MINIMALE_LIBELLE_COLONNE_EN_PIXELS,
  );

  const libelles: ReactElement[] = [];
  for (
    let numeroColonne = premiereColonneVisible;
    numeroColonne <= derniereColonneVisible;
    numeroColonne++
  ) {
    const estLaColonneSurvolee = caseSurvolee?.numeroColonne === numeroColonne;
    const estUnLibelleAAfficher = moduloPositif(numeroColonne, ecartEntreLibelles) === 0;
    if (!estLaColonneSurvolee && !estUnLibelleAAfficher) continue;

    const centreDeLaColonneEnPixels =
      positionXDuBordGaucheDeColonne(camera, dimensionsZone, numeroColonne) +
      camera.tailleCaseEnPixels / 2;

    libelles.push(
      <span key={numeroColonne} style={styleLibelleColonne(centreDeLaColonneEnPixels, estLaColonneSurvolee)}>
        {nomDeColonne(numeroColonne)}
      </span>,
    );
  }

  return <div style={styleBandeauColonnes}>{libelles}</div>;
}