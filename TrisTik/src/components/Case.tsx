import { memo } from 'react';
import { styleCase } from '../grid/styles.ts';

interface ProprietesDeCase {
  numeroColonne: number;
  numeroLigne: number;
}

// une case de la grille ; mémorisée : elle ne se re-rend que si ses numéros changent
function Case({ numeroColonne, numeroLigne }: ProprietesDeCase) {
  return <div style={styleCase(numeroColonne, numeroLigne)} />;
}

export default memo(Case);