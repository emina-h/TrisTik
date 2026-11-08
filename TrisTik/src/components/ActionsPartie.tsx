import { useRef, useState } from "react";

interface ProprietesActionsPartie {
  partieTerminee: boolean;
  onTournerHoraire: () => void;
  onTournerAntihoraire: () => void;
  onReinitialiser: () => void;
  onExporter: () => void;
  onExporterSous: () => void;
  onImporter: (fichier: File) => Promise<void>;
}

export default function ActionsPartie({
  partieTerminee,
  onTournerHoraire,
  onTournerAntihoraire,
  onReinitialiser,
  onExporter,
  onExporterSous,
  onImporter,
}: ProprietesActionsPartie) {
  const fichierRef = useRef<HTMLInputElement>(null);
  const [survolZoneImport, setSurvolZoneImport] = useState(false);

  return (
    <>
      <div>
        <p style={{ fontSize: 13, margin: "0 0 8px" }}>
          Rotation du bloc actuel
        </p>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            disabled={partieTerminee}
            onClick={onTournerAntihoraire}
            aria-label="Tourner dans le sens antihoraire"
            title="Tourner dans le sens antihoraire"
            style={{
              flex: 1,
              padding: "10px 4px",
              cursor: partieTerminee ? "not-allowed" : "pointer",
              opacity: partieTerminee ? 0.5 : 1,
            }}
          >
            ↺ Antihoraire
          </button>

          <button
            type="button"
            disabled={partieTerminee}
            onClick={onTournerHoraire}
            aria-label="Tourner dans le sens horaire"
            title="Tourner dans le sens horaire"
            style={{
              flex: 1,
              padding: "10px 4px",
              cursor: partieTerminee ? "not-allowed" : "pointer",
              opacity: partieTerminee ? 0.5 : 1,
            }}
          >
            ↻ Horaire
          </button>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          marginTop: 12,
        }}
      >
        <button
          type="button"
          onClick={onExporter}
          style={{ padding: "10px 12px", cursor: "pointer" }}
        >
          Exporter la partie
        </button>

        <button
          type="button"
          onClick={onExporterSous}
          style={{ padding: "10px 12px", cursor: "pointer" }}
        >
          Exporter sous...
        </button>

        <button
          type="button"
          onClick={() => fichierRef.current?.click()}
          style={{ padding: "10px 12px", cursor: "pointer" }}
        >
          Choisir un fichier
        </button>

        <input
          ref={fichierRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(evenement) => {
            const fichier = evenement.target.files?.[0];

            if (fichier) {
              void onImporter(fichier);
            }

            evenement.target.value = "";
          }}
        />

        <div
          role="region"
          aria-label="Zone de dépôt pour importer une partie"
          onDragOver={(evenement) => {
            evenement.preventDefault();
            evenement.dataTransfer.dropEffect = "copy";
            setSurvolZoneImport(true);
          }}
          onDragLeave={() => setSurvolZoneImport(false)}
          onDrop={(evenement) => {
            evenement.preventDefault();
            setSurvolZoneImport(false);
            const fichier = evenement.dataTransfer.files[0];

            if (fichier) {
              void onImporter(fichier);
            }
          }}
          style={{
            padding: 12,
            textAlign: "center",
            color: "#a9b8ae",
            background: survolZoneImport ? "#2d493f" : "#192b25",
            border: `1px dashed ${survolZoneImport ? "#b4e6c7" : "#6c887a"}`,
            borderRadius: 6,
            fontSize: 13,
          }}
        >
          Déposer un fichier JSON ici
        </div>
      </div>

      <button
        type="button"
        className="danger"
        onClick={onReinitialiser}
        style={{ marginTop: "auto", padding: "10px 12px", cursor: "pointer" }}
      >
        Tout réinitialiser
      </button>
    </>
  );
}
