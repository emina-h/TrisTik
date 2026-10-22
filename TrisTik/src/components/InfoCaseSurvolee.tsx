import { useGrille } from '../context/useGrille.ts';
import { formaterNombreAvecSigneMoins, nomDeColonne } from '../grid/labels.ts';
import { styleInfoCaseSurvolee } from '../grid/styles.ts';

export default function InfoCaseSurvolee() {
  const { caseSurvolee } = useGrille();

  return (
    <div role="status" aria-live="polite" style={styleInfoCaseSurvolee(Boolean(caseSurvolee))}>
      {caseSurvolee
        ? `Colonne ${nomDeColonne(caseSurvolee.numeroColonne)}  ·  Ligne ${formaterNombreAvecSigneMoins(caseSurvolee.numeroLigne)}`
        : 'Survole une case pour voir sa position'}
    </div>
  );
}