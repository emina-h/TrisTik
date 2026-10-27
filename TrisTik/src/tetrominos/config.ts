import type {
  CelluleTetromino,
  Tetromino,
  TypeTetromino,
  Biome,
} from "./types.ts";

export const FORMES: Record<TypeTetromino, CelluleTetromino[]> = {
  I: [
    { colonne: 0, ligne: 0 },
    { colonne: 1, ligne: 0 },
    { colonne: 2, ligne: 0 },
    { colonne: 3, ligne: 0 },
  ],
  O: [
    { colonne: 0, ligne: 0 },
    { colonne: 1, ligne: 0 },
    { colonne: 0, ligne: 1 },
    { colonne: 1, ligne: 1 },
  ],
  T: [
    { colonne: 0, ligne: 0 },
    { colonne: 1, ligne: 0 },
    { colonne: 2, ligne: 0 },
    { colonne: 1, ligne: 1 },
  ],
  S: [
    { colonne: 1, ligne: 0 },
    { colonne: 2, ligne: 0 },
    { colonne: 0, ligne: 1 },
    { colonne: 1, ligne: 1 },
  ],
  Z: [
    { colonne: 0, ligne: 0 },
    { colonne: 1, ligne: 0 },
    { colonne: 1, ligne: 1 },
    { colonne: 2, ligne: 1 },
  ],
  J: [
    { colonne: 0, ligne: 0 },
    { colonne: 0, ligne: 1 },
    { colonne: 1, ligne: 1 },
    { colonne: 2, ligne: 1 },
  ],
  L: [
    { colonne: 2, ligne: 0 },
    { colonne: 0, ligne: 1 },
    { colonne: 1, ligne: 1 },
    { colonne: 2, ligne: 1 },
  ],
};

export const COULEURS_TETROMINOS: Record<TypeTetromino, string> = {
  I: "#22d3ee",
  O: "#facc15",
  T: "#c084fc",
  S: "#4ade80",
  Z: "#fb7185",
  J: "#60a5fa",
  L: "#fb923c",
};

export const NOMS_TETROMINOS: Record<TypeTetromino, string> = {
  I: "",
  O: "",
  T: "",
  S: "",
  Z: "",
  J: "",
  L: "",
};

export const TYPES_TETROMINOS: TypeTetromino[] = [
  "I", "O", "T", "S", "Z", "J", "L",
];

/**
 * Renvoie les cellules du tétromino après un nombre
 * de rotations de 90 degrés dans le sens horaire.
 */
export function tournerForme(
  type: TypeTetromino,
  rotation: number,
): CelluleTetromino[] {
  let cellules = FORMES[type].map((cellule) => ({ ...cellule }));

  const nombreRotations = ((rotation % 4) + 4) % 4;

  // Le carré O ne change pas d'apparence en tournant.
  if (type === "O") {
    return cellules;
  }

  for (let i = 0; i < nombreRotations; i++) {
    cellules = cellules.map((cellule) => ({
      colonne: -cellule.ligne,
      ligne: cellule.colonne,
    }));

    // Ramène les coordonnées pour commencer à (0, 0).
    const minColonne = Math.min(
      ...cellules.map((cellule) => cellule.colonne),
    );
    const minLigne = Math.min(
      ...cellules.map((cellule) => cellule.ligne),
    );

    cellules = cellules.map((cellule) => ({
      colonne: cellule.colonne - minColonne,
      ligne: cellule.ligne - minLigne,
    }));
  }

  return cellules;
}

/**
 * Retourne les cellules avec une origine située sur une cellule occupée.
 * La première cellule de la forme se trouve toujours en (0, 0).
 */
export function tournerFormeAncree(
  type: TypeTetromino,
  rotation: number,
): CelluleTetromino[] {
  const cellules = tournerForme(type, rotation);
  const ancre = cellules[0];

  return cellules.map((cellule) => ({
    colonne: cellule.colonne - ancre.colonne,
    ligne: cellule.ligne - ancre.ligne,
  }));
}

export const BIOMES: Record<
  Biome,
  { nom: string; couleur: string; poids: number }
> = {
  noir: { nom: "Noir", couleur: "#202124", poids: 17.5 },
  rouge: { nom: "Rouge", couleur: "#e53935", poids: 30 },
  vert: { nom: "Vert", couleur: "#43a047", poids: 30 },
  jaune: { nom: "Jaune", couleur: "#fdd835", poids: 17.5 },
  bleu: { nom: "Bleu", couleur: "#1e88e5", poids: 5 },
};

/**
 * Étape 1 : choix du nombre de biomes distincts.
 */
function tirerNombreBiomes(): number {
  const tirage = Math.random() * 100;

  if (tirage < 15) return 1;
  if (tirage < 60) return 2;
  if (tirage < 85) return 3;

  return 4;
}

/**
 * Étape 2 : sélection pondérée de biomes distincts.
 * Un biome sélectionné ne peut pas être sélectionné une seconde fois
 * dans cette étape.
 */
function tirerBiomesDistincts(nombre: number): Biome[] {
  const disponibles = (
    Object.keys(BIOMES) as Biome[]
  ).map((biome) => ({
    biome,
    poids: BIOMES[biome].poids,
  }));

  const resultat: Biome[] = [];

  while (resultat.length < nombre) {
    const poidsTotal = disponibles.reduce(
      (total, item) => total + item.poids,
      0,
    );

    let tirage = Math.random() * poidsTotal;

    const index = disponibles.findIndex((item) => {
      tirage -= item.poids;
      return tirage < 0;
    });

    const position = index < 0
      ? disponibles.length - 1
      : index;

    const selection = disponibles.splice(position, 1)[0];

    resultat.push(selection.biome);
  }

  return resultat;
}

/**
 * Chaque carré choisit uniformément un biome parmi ceux
 * sélectionnés pour son tétromino.
 *
 * La répartition des quatre carrés n'est pas imposée :
 * un biome peut occuper 1, 2, 3 ou 4 carrés.
 */
function genererBiomesPiece(): Biome[] {
  const nombreBiomes = tirerNombreBiomes();
  const biomesDisponibles = tirerBiomesDistincts(nombreBiomes);

  return Array.from({ length: 4 }, () => {
    const index = Math.floor(
      Math.random() * biomesDisponibles.length,
    );

    return biomesDisponibles[index];
  });
}

export function creerTetromino(): Tetromino {
  const type =
    TYPES_TETROMINOS[Math.floor(Math.random() * TYPES_TETROMINOS.length)];

  return {
    id: crypto.randomUUID(),
    type,
    biomes: genererBiomesPiece(),
  };
}

export function creerFileTetrominos(nombre = 3): Tetromino[] {
  return Array.from(
    { length: nombre },
    () => creerTetromino(),
  );
}