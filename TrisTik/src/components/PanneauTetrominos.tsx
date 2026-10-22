import ApercuTetromino from "./ApercuTetrominos.tsx";
import {
    NOMS_TETROMINOS,
} from "../tetrominos/config.ts";
import type { Tetromino } from "../tetrominos/type.ts";

interface ProprietesPanneau {
    prochains: Tetromino[];
    nombrePlaces: number;
    onReinitialiser: () => void;
}

export default function PanneauTetrominos({
    prochains,
    nombrePlaces,
    onReinitialiser,
}: ProprietesPanneau) {
    return (
        <aside
            style={{
                width: 250,
                minWidth: 220,
                height: "100%",
                boxSizing: "border-box",
                alignSelf: "stretch",
                padding: 16,
                display: "flex",
                flexDirection: "column",
                gap: 18,
                background: "#20362f",
                border: "1px solid #40584d",
                borderRadius: 10,
                color: "#eef3dc",
            }}
        >
            <div>
                <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>
                    Tétrominos
                </h2>
                <p style={{ margin: 0, fontSize: 13, color: "#a9b8ae" }}>
                    Les trois prochains à placer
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
                            border: `1px solid ${index === 0 ? "#8cae9b" : "#40584d"}`,
                            borderRadius: 8,
                        }}
                    >
                        <ApercuTetromino type={tetromino.type} />

                        <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>
                                {NOMS_TETROMINOS[tetromino.type]}
                            </div>
                            <div style={{ color: "#a9b8ae", fontSize: 12 }}>
                                {index === 0 ? "Prochain à placer" : `Position ${index + 1}`}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div style={{ fontSize: 13, color: "#a9b8ae" }}>
                Tétrominos placés : {nombrePlaces}
            </div>

            <button
                type="button"
                className="danger"
                onClick={onReinitialiser}
                style={{ marginTop: "auto", padding: "10px 12px" }}
            >
                Tout réinitialiser
            </button>
        </aside>
    );
}