import type { Sauvegarde } from "./sauvegarde.ts";
import type { Tetromino, TetrominoPlace } from "./tetrominos/types.ts";
import type { ResultatScore } from "./tetrominos/score.ts";

type MessageTravailleur =
  | { type: "initialiser" | "remplacer"; sauvegarde: Sauvegarde }
  | { type: "rotation"; rotation: number }
  | {
    type: "placement";
    tetrominoPlace: TetrominoPlace;
    prochains: Tetromino[];
    scoreTotal: number;
    dernierScore: ResultatScore;
  }
  | { type: "exporter" | "exporterContenu" };

type ReponseTravailleur =
  | { type: "telechargement"; url: string }
  | { type: "contenu"; contenu: string };

const contexteTravail = self as unknown as {
  onmessage: ((evenement: MessageEvent<MessageTravailleur>) => void) | null;
  postMessage: (message: ReponseTravailleur) => void;
};

let sauvegarde: Sauvegarde | null = null;

contexteTravail.onmessage = ({ data }) => {
  switch (data.type) {
    case "initialiser":
    case "remplacer":
      sauvegarde = data.sauvegarde;
      break;
    case "rotation":
      if (sauvegarde) {
        sauvegarde.rotation = data.rotation;
      }
      break;
    case "placement":
      if (sauvegarde) {
        sauvegarde.tetrominosPlaces.push(data.tetrominoPlace);
        sauvegarde.prochains = data.prochains;
        sauvegarde.rotation = 0;
        sauvegarde.scoreTotal = data.scoreTotal;
        sauvegarde.dernierScore = data.dernierScore;
      }
      break;
    case "exporter":
    case "exporterContenu":
      if (sauvegarde) {
        sauvegarde.dateSauvegarde = new Date().toISOString();
        const contenu = JSON.stringify(sauvegarde, null, 2);

        if (data.type === "exporter") {
          contexteTravail.postMessage({
            type: "telechargement",
            url: `data:application/json;charset=utf-8,${encodeURIComponent(contenu)}`,
          });
        } else {
          contexteTravail.postMessage({ type: "contenu", contenu });
        }
      }
      break;
  }
};
