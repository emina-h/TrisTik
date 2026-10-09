import { createContext, useContext } from 'react';
import type { ValeurDeLaGrille } from '../grid/types.tsx';

export const ContexteGrille = createContext<ValeurDeLaGrille | null>(null);

export function useGrille(): ValeurDeLaGrille {
  const valeurDeLaGrille = useContext(ContexteGrille);
  if (!valeurDeLaGrille) {
    throw new Error("useGrille doit être utilisé à l'intérieur de <Grille>");
  }
  return valeurDeLaGrille;
}