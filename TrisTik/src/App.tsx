import Grille from './components/Grille.tsx';
import { stylePage, styleTitre, styleTexteAide } from './grid/styles.ts';

export default function App() {
  return (
    <div style={stylePage}>
      <h1 style={styleTitre}>TrisTik</h1>

      {/* La grille est un élément parmi d'autres : on peut ajouter des blocs autour */}
      <Grille />

      <p style={styleTexteAide}>
        Flèches : se déplacer · Shift + ↑ / ↓ : zoomer / dézoomer · Glisser : déplacer
      </p>
    </div>
  );
}