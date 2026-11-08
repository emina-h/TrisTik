import type { ResultatScore } from "../tetrominos/score.ts";

interface ProprietesScorePartie {
  scoreTotal: number;
  dernierScore: ResultatScore | null;
  scoreRoutes: number;
  nombreRoutes: number;
}

export default function ScorePartie({
  scoreTotal,
  dernierScore,
  scoreRoutes,
  nombreRoutes,
}: ProprietesScorePartie) {
  return (
    <div
      style={{
        padding: 12,
        background: "#192b25",
        border: "1px solid #40584d",
        borderRadius: 8,
      }}
    >
      <h3 style={{ margin: "0 0 8px", fontSize: 15 }}>Score de la partie</h3>

      <div
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: "#b4e6c7",
          marginBottom: 12,
        }}
      >
        {scoreTotal} pts
      </div>

      <div
        data-testid="score-routes"
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
          color: "#a9b8ae",
          marginTop: -6,
          marginBottom: 12,
        }}
      >
        <span>Routes ({nombreRoutes})</span>
        <strong>+{scoreRoutes}</strong>
      </div>

      <div
        style={{
          borderTop: "1px solid #40584d",
          paddingTop: 10,
          fontSize: 12,
          color: "#a9b8ae",
        }}
      >
        <p style={{ margin: "4px 0" }}>Dernière pièce posée</p>

        {dernierScore ? (
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Pose</span>
              <strong>+{dernierScore.pointsPose}</strong>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Contacts identiques</span>
              <strong>+{dernierScore.aretesIdentiques}</strong>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Bonus placement parfait</span>
              <strong>+{dernierScore.bonusParfait}</strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 8,
                paddingTop: 8,
                borderTop: "1px solid #40584d",
                color: "#b4e6c7",
                fontSize: 14,
              }}
            >
              <strong>Points gagnés</strong>
              <strong>+{dernierScore.total}</strong>
            </div>

            <p style={{ margin: "8px 0 0", fontSize: 11 }}>
              {dernierScore.aretesIdentiques} / {dernierScore.nombreAretes}{" "}
              arêtes correspondantes
            </p>
          </>
        ) : (
          <p style={{ margin: 0 }}>Aucun tétromino posé.</p>
        )}
      </div>
    </div>
  );
}
