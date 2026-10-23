import ApercuTetromino from "./ApercuTetrominos.tsx";
import { NOMS_TETROMINOS } from "../tetrominos/config.ts";
import type { Tetromino } from "../tetrominos/types.ts";

interface ProprietesPanneau {
    prochains: Tetromino[];
    rotation: number;
    nombrePlaces: number;
    onTournerHoraire: () => void;
    onTournerAntihoraire: () => void;
    onReinitialiser: () => void;
}

export default function PanneauTetrominos({
    prochains,
    rotation,
    nombrePlaces,
    onTournerHoraire,
    onTournerAntihoraire,
    onReinitialiser,
}: ProprietesPanneau) {
    return (
        <aside
            style={{
                width: 250,
                minWidth: 220,
                alignSelf: "stretch",
                padding: 16,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                background: "#20362f",
                border: "1px solid #40584d",
                borderRadius: 10,
                color: "#eef3dc",
                overflowY: "auto",
            }}
        >
            <div>
                <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>
                    Tétrominos
                </h2>
                <p style={{ margin: 0, fontSize: 13, color: "#a9b8ae" }}>
                    Place les blocs dans l'ordre
                </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {prochains.map((tetromino, index) => (
                    <div
                        key={tetromino.id}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: 12,
                            background: index === 0 ? "#2d493f" : "#192b25",
                            border: `2px solid ${index === 0 ? "#b4e6c7" : "#40584d"
                                }`,
                            borderRadius: 8,
                            opacity: index === 0 ? 1 : 0.8,
                        }}
                    >
                        <ApercuTetromino
                            type={tetromino.type}
                            rotation={index === 0 ? rotation : 0}
                        />

                        <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>
                                {NOMS_TETROMINOS[tetromino.type]}
                            </div>
                            <div style={{ color: "#a9b8ae", fontSize: 12 }}>
                                {index === 0
                                    ? "À placer maintenant"
                                    : `Suivant : ${index + 1}`}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div>
                <p style={{ fontSize: 13, margin: "0 0 8px" }}>
                    Rotation du bloc actuel
                </p>

                <div style={{ display: "flex", gap: 8 }}>
                    <button
                        type="button"
                        onClick={onTournerAntihoraire}
                        aria-label="Tourner dans le sens antihoraire"
                        title="Tourner dans le sens antihoraire"
                        style={{
                            flex: 1,
                            padding: "10px 4px",
                            cursor: "pointer",
                        }}
                    >
                        ↺ Antihoraire
                    </button>

                    <button
                        type="button"
                        onClick={onTournerHoraire}
                        aria-label="Tourner dans le sens horaire"
                        title="Tourner dans le sens horaire"
                        style={{
                            flex: 1,
                            padding: "10px 4px",
                            cursor: "pointer",
                        }}
                    >
                        ↻ Horaire
                    </button>
                </div>

                <p style={{ color: "#a9b8ae", fontSize: 12 }}>
                    R : horaire · Maj + R : antihoraire
                </p>
            </div>

            <div style={{ fontSize: 13, color: "#a9b8ae" }}>
                Tétrominos placés : {nombrePlaces}
            </div>

            <button
                type="button"
                className="danger"
                onClick={onReinitialiser}
                style={{
                    marginTop: "auto",
                    padding: "10px 12px",
                    cursor: "pointer",
                }}
            >
                Tout réinitialiser
            </button>
        </aside>
    );
}