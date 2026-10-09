import { useEffect, useRef } from 'react';

// renvoie une référence vers l'ensemble des touches actuellement enfoncées
// (une référence et non un état : appuyer sur une touche ne doit pas refaire un rendu)
export function useClavier() {
  const touchesEnfoncees = useRef<Set<string>>(new Set());

  useEffect(() => {
    const quandUneToucheEstEnfoncee = (evenement: KeyboardEvent) => {
      if (evenement.key.startsWith('Arrow')) evenement.preventDefault(); // évite que la page défile
      touchesEnfoncees.current.add(evenement.key);
    };
    const quandUneToucheEstRelachee = (evenement: KeyboardEvent) => {
      touchesEnfoncees.current.delete(evenement.key);
    };
    const quandLaFenetreEstQuittee = () => {
      touchesEnfoncees.current.clear();
    };

    window.addEventListener('keydown', quandUneToucheEstEnfoncee);
    window.addEventListener('keyup', quandUneToucheEstRelachee);
    window.addEventListener('blur', quandLaFenetreEstQuittee);

    return () => {
      window.removeEventListener('keydown', quandUneToucheEstEnfoncee);
      window.removeEventListener('keyup', quandUneToucheEstRelachee);
      window.removeEventListener('blur', quandLaFenetreEstQuittee);
    };
  }, []);

  return touchesEnfoncees;
}