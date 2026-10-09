// modulo toujours positif (utile pour les numéros négatifs)
export const moduloPositif = (nombre: number, diviseur: number): number =>
  ((nombre % diviseur) + diviseur) % diviseur;

// utilise un vrai signe moins pour les nombres négatifs
export const formaterNombreAvecSigneMoins = (nombre: number): string =>
  nombre < 0 ? `−${-nombre}` : String(nombre);

// 0 → A, 25 → Z, 26 → AA, 27 → AB ...
const convertirNombreEnLettres = (nombreAConvertir: number): string => {
  let lettresObtenues = '';
  let nombreRestant = nombreAConvertir + 1;
  while (nombreRestant > 0) {
    const indexLettre = (nombreRestant - 1) % 26;
    lettresObtenues = String.fromCharCode(65 + indexLettre) + lettresObtenues;
    nombreRestant = Math.floor((nombreRestant - 1) / 26);
  }
  return lettresObtenues;
};

// colonnes négatives : −1 → −A, −2 → −B ...
export const nomDeColonne = (numeroColonne: number): string =>
  numeroColonne >= 0
    ? convertirNombreEnLettres(numeroColonne)
    : `−${convertirNombreEnLettres(-numeroColonne - 1)}`;

const ECARTS_POSSIBLES_ENTRE_LIBELLES = [1, 2, 5, 10, 20, 50, 100, 500, 1000];

// choisit l'écart (en nombre de cases) entre deux libellés pour qu'ils ne se chevauchent pas
export const choisirEcartEntreLibelles = (
  tailleCaseEnPixels: number,
  largeurMinimaleParLibelleEnPixels: number,
): number =>
  ECARTS_POSSIBLES_ENTRE_LIBELLES.find(
    (ecart) => ecart >= largeurMinimaleParLibelleEnPixels / tailleCaseEnPixels,
  ) ?? 1000;