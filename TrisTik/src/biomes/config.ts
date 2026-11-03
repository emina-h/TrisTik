export const BIOMES = {
  noir: { nom: "Noir", couleur: "#202124", poids: 17.5 },
  rouge: { nom: "Rouge", couleur: "#e53935", poids: 30 },
  vert: { nom: "Vert", couleur: "#43a047", poids: 30 },
  jaune: { nom: "Jaune", couleur: "#fdd835", poids: 17.5 },
  bleu: { nom: "Bleu", couleur: "#1e88e5", poids: 5 },
} as const;

export type Biome = keyof typeof BIOMES;

function tirerNombreBiomes(): number {
  const tirage = Math.random() * 100;

  // Les seuils cumulent les probabilités : 15 %, puis 45 %, puis 25 %.
  // Les valeurs restantes correspondent aux 15 % de chances d'en tirer 4.
  if (tirage < 15) return 1;
  if (tirage < 60) return 2;
  if (tirage < 85) return 3;

  return 4;
}

function tirerBiomesDistincts(nombreBiomesSouhaites: number): Biome[] {
  const biomesDisponibles = Object.keys(BIOMES) as Biome[]; // tous les biomes sont disponibles au premier tirage

  const biomesSelectionnes: Biome[] = [];

  while (biomesSelectionnes.length < nombreBiomesSouhaites) {
    let poidsTotalDisponible = 0; // Le total des poids des biomes encore disponibles pour le tirage.

    for (const biome of biomesDisponibles) {
      poidsTotalDisponible += BIOMES[biome].poids;
    }

    // Le tirage choisit un nombre entre 0 et le poids total disponible.
    // Le biome dont la portion de l'intervalle contient ce nombre est choisi.
    let poidsRestantPourLeTirage = Math.random() * poidsTotalDisponible;

    // Parcourt les poids dans l'ordre : chaque poids couvre une portion de
    // l'intervalle. Le premier qui fait passer le tirage sous zéro est choisi.
    const indexBiomeSelectionne = biomesDisponibles.findIndex((biome) => {
      poidsRestantPourLeTirage -= BIOMES[biome].poids;
      return poidsRestantPourLeTirage < 0;
    });

    // Retire le biome choisi des candidats : il ne pourra pas être repris
    // pendant la sélection des biomes distincts de cette pièce.
    const biomeSelectionne = biomesDisponibles.splice(indexBiomeSelectionne, 1)[0];
    biomesSelectionnes.push(biomeSelectionne);
  }

  return biomesSelectionnes;
}

/** construit la liste des biomes d'un tétromino, avec un biome par cellule */
export function genererBiomesTetromino(): Biome[] {
  const nombreBiomes = tirerNombreBiomes();
  const biomesDisponibles = tirerBiomesDistincts(nombreBiomes);

  // Place chaque biome tiré au moins une fois parmi les quatre cases.
  const biomesParCase = [...biomesDisponibles];

  // Les cases restantes reprennent un biome au hasard dans la palette.
  for (let indexCase = biomesParCase.length; indexCase < 4; indexCase += 1) {
    const indexBiome = Math.floor(Math.random() * biomesDisponibles.length);
    biomesParCase.push(biomesDisponibles[indexBiome]);
  }

  // Mélange les positions pour ne pas réserver les premières cases à la palette.
  for (let indexCase = biomesParCase.length - 1; indexCase > 0; indexCase -= 1) {
    const indexAleatoire = Math.floor(Math.random() * (indexCase + 1));
    const biomeTemporaire = biomesParCase[indexCase];

    biomesParCase[indexCase] = biomesParCase[indexAleatoire];
    biomesParCase[indexAleatoire] = biomeTemporaire;
  }

  return biomesParCase;
}