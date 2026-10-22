
import Grille from "./components/Grille.tsx";
import PanneauTetrominos from "./components/PanneauTetrominos.tsx";
import { stylePage, styleTitre, styleTexteAide } from "./grid/styles.ts";
import { creerFileTetrominos } from "./tetrominos/config.ts";

export default function App() {
  const prochains = creerFileTetrominos(3);

  return (
    <div style={stylePage}>
      <h1 style={styleTitre}>TrisTik</h1>

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          gap: 16,
          width: "100%",
          maxWidth: 1600,
          flex: 1,
          minHeight: 0,
          minWidth: 0,
        }}
      >
        <div
          style={{
            flex: 1,
            minWidth: 0,
            height: "100%",
          }}
        >
          <Grille />
        </div>

        <PanneauTetrominos
          prochains={prochains}
          nombrePlaces={0}
          onReinitialiser={() => { }}
        />
      </div>

      <p style={styleTexteAide}>
        Flèches : se déplacer · Shift + ↑ / ↓ : zoomer / dézoomer ·
        Glisser : déplacer
      </p>
    </div>
  );
}
