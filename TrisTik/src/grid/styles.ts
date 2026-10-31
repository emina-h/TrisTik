import type { CSSProperties } from 'react';
import { COULEURS, MARGE_LIBELLES_EN_PIXELS } from './config.ts';

const POLICE_SYSTEME = 'system-ui, sans-serif';

export const stylePage: CSSProperties = {
  height: "100vh",
  width: "100%",
  overflow: "hidden",
  background: COULEURS.fondDeLaPage,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 16,
  padding: "16px",
  boxSizing: "border-box",
  fontFamily: POLICE_SYSTEME,
  color: COULEURS.texteClair,
};

export const styleTitre: CSSProperties = { margin: 0, fontSize: 24, fontWeight: 600 };

export const styleTexteAide: CSSProperties = {
  margin: 0,
  fontSize: 13,
  color: COULEURS.texteAttenue,
};

export const styleConteneurGrille = (
  glisseEnCours: boolean,
): CSSProperties => ({
  position: "relative",
  width: "100%",
  height: "100%",
  minWidth: 0,
  minHeight: 0,
  background: COULEURS.fondBlanc,
  border: `1px solid ${COULEURS.bordDuConteneur}`,
  borderRadius: 8,
  overflow: "hidden",
  touchAction: "none",
  userSelect: "none",
  cursor: glisseEnCours ? "grabbing" : "pointer",
});

// zone des cases : fournit la taille d'une case à tous ses descendants via une variable CSS
export const styleZoneGrille = (tailleCaseEnPixels: number): CSSProperties =>
  ({
    position: 'absolute',
    left: MARGE_LIBELLES_EN_PIXELS,
    top: MARGE_LIBELLES_EN_PIXELS,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    '--taille-case': `${tailleCaseEnPixels}px`,
  }) as CSSProperties; // TypeScript ne connaît pas les variables CSS personnalisées

// plan qui contient toutes les cases : on le déplace d'un bloc au lieu de déplacer chaque case
export const stylePlanDeGrille = (
  decalageXEnPixels: number,
  decalageYEnPixels: number,
): CSSProperties => ({
  position: 'absolute',
  left: 0,
  top: 0,
  transform: `translate(${decalageXEnPixels}px, ${decalageYEnPixels}px)`,
  willChange: 'transform',
});

// une case : position et taille calculées à partir de son numéro et de la variable CSS
export const styleCase = (numeroColonne: number, numeroLigne: number): CSSProperties => ({
  position: 'absolute',
  left: `calc(var(--taille-case) * ${numeroColonne})`,
  top: `calc(var(--taille-case) * ${numeroLigne})`,
  width: 'var(--taille-case)',
  height: 'var(--taille-case)',
  boxSizing: 'border-box',
  borderRight: `1px solid ${COULEURS.traitDeGrille}`,
  borderBottom: `1px solid ${COULEURS.traitDeGrille}`,
});

export const styleCaseSurvolee = (
  positionXEnPixels: number,
  positionYEnPixels: number,
  tailleCaseEnPixels: number,
): CSSProperties => ({
  position: 'absolute',
  left: positionXEnPixels,
  top: positionYEnPixels,
  width: tailleCaseEnPixels,
  height: tailleCaseEnPixels,
  boxSizing: 'border-box',
  background: COULEURS.remplissageCaseSurvolee,
  border: `1px solid ${COULEURS.contourCaseSurvolee}`,
  pointerEvents: 'none',
});

export const styleBandeauColonnes: CSSProperties = {
  position: 'absolute',
  top: 0,
  left: MARGE_LIBELLES_EN_PIXELS,
  right: 0,
  height: MARGE_LIBELLES_EN_PIXELS,
  overflow: 'hidden',
  pointerEvents: 'none',
};

export const styleBandeauLignes: CSSProperties = {
  position: 'absolute',
  left: 0,
  top: MARGE_LIBELLES_EN_PIXELS,
  bottom: 0,
  width: MARGE_LIBELLES_EN_PIXELS,
  overflow: 'hidden',
  pointerEvents: 'none',
};

const styleLibelleCommun = (estMisEnEvidence: boolean): CSSProperties => ({
  position: 'absolute',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: POLICE_SYSTEME,
  fontSize: estMisEnEvidence ? 12 : 11,
  fontWeight: estMisEnEvidence ? 600 : 400,
  color: estMisEnEvidence ? COULEURS.texteMisEnEvidence : COULEURS.texteDiscret,
  background: estMisEnEvidence ? COULEURS.fondBlanc : 'transparent', // masque les voisins
  zIndex: estMisEnEvidence ? 1 : 0,
});

export const styleLibelleColonne = (
  centreXEnPixels: number,
  estMisEnEvidence: boolean,
): CSSProperties => ({
  ...styleLibelleCommun(estMisEnEvidence),
  left: centreXEnPixels,
  top: 0,
  height: MARGE_LIBELLES_EN_PIXELS,
  padding: '0 8px',
  transform: 'translateX(-50%)',
});

export const styleLibelleLigne = (
  centreYEnPixels: number,
  estMisEnEvidence: boolean,
): CSSProperties => ({
  ...styleLibelleCommun(estMisEnEvidence),
  top: centreYEnPixels,
  left: 0,
  width: MARGE_LIBELLES_EN_PIXELS,
  padding: '4px 0',
  transform: 'translateY(-50%)',
});

export const styleInfoCaseSurvolee = (uneCaseEstSurvolee: boolean): CSSProperties => ({
  fontSize: 15,
  fontWeight: 500,
  height: 20,
  whiteSpace: 'pre',
  color: uneCaseEstSurvolee ? COULEURS.texteClair : COULEURS.texteAttenue,
});