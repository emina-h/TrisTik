// point du monde (en nombre de cases) affiché au centre de la grille + taille d'une case
export interface Camera {
  colonneCentre: number;
  ligneCentre: number;
  tailleCaseEnPixels: number;
}

export interface Dimensions {
  largeur: number;
  hauteur: number;
}

export interface PositionEnPixels {
  x: number;
  y: number;
}

// identifie une case de la grille par ses coordonnées dans le monde
export interface CaseDeGrille {
  numeroColonne: number;
  numeroLigne: number;
}

export interface PlageVisible {
  premiereColonneVisible: number;
  derniereColonneVisible: number;
  premiereLigneVisible: number;
  derniereLigneVisible: number;
}

// valeur partagée par <Grid> à tous ses descendants
export interface ValeurDeLaGrille {
  camera: Camera;
  dimensionsZone: Dimensions;
  caseSurvolee: CaseDeGrille | null;
}