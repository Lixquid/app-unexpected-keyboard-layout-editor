import { useState } from "preact/hooks";
import { ExportCard } from "./components/ExportCard";
import { KeyboardDialog } from "./components/KeyboardDialog";
import { ModmapCard } from "./components/ModmapCard";
import { NewCard } from "./components/NewCard";
import { Row } from "./components/Row";
import { KeyboardData, PreviewModifier, newRow } from "./lib/data";
import { defaultTemplate, templateKeyboard } from "./lib/keyboards";
import { HistoryQueue, useInitRef } from "./lib/util";

/** Toggles bootstrap theme between light and dark */
function toggleDarkMode() {
    const html = document.querySelector("html");
    if (html !== null) {
        html.dataset["bsTheme"] =
            html.dataset["bsTheme"] === "dark" ? "light" : "dark";
    }
}

const HISTORY_SIZE = 100;

export function App() {
    const [keyboard, setKeyboardRaw] = useState<KeyboardData>(() =>
        templateKeyboard(defaultTemplate),
    );
    const [showKeyboardDialog, setShowKeyboardDialog] = useState(false);
    const [moveMode, setMoveMode] = useState(false);
    const [showModmap, setShowModmap] = useState(false);
    const [previewModifier, setPreviewModifier] =
        useState<PreviewModifier>("normal");
    const kbHistory = useInitRef(
        () => new HistoryQueue<KeyboardData>(keyboard, HISTORY_SIZE),
    );

    function setKeyboard(kb: KeyboardData) {
        kbHistory.current.add(kb);
        setKeyboardRaw(kb);
    }

    return (
        <>
            <div class="container py-5">
                <div class="d-flex justify-content-between align-items-center mb-5 flex-wrap">
                    <h1>Unexpected Keyboard Layout Editor</h1>
                    <div>
                        <button
                            class="btn btn-outline-secondary me-2"
                            onClick={toggleDarkMode}
                            title="Toggle dark mode"
                        >
                            <i class="bi bi-moon-fill" />
                        </button>
                        <a
                            href="https://lixquid.com"
                            class="btn btn-outline-primary"
                        >
                            <i class="bi bi-box-arrow-up-right me-2" />
                            lixquid.com
                        </a>
                    </div>
                </div>
                <p class="lead mb-5">
                    A layout editor for the{" "}
                    <a href="https://github.com/Julow/Unexpected-Keyboard">
                        Unexpected Keyboard
                    </a>{" "}
                    for Android devices. Get it on{" "}
                    <a href="https://play.google.com/store/apps/details?id=juloo.keyboard2">
                        Google Play
                    </a>{" "}
                    or{" "}
                    <a href="https://f-droid.org/packages/juloo.keyboard2/">
                        F-Droid
                    </a>
                    .
                </p>
                <NewCard setKeyboard={setKeyboard} />
                <div class="card">
                    <div class="card-header">
                        <h4 class="mb-0">Keyboard Layout</h4>
                    </div>
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <div>
                                <button
                                    class="btn btn-outline-secondary me-2"
                                    onClick={() => {
                                        setKeyboardRaw(
                                            kbHistory.current.undo(),
                                        );
                                    }}
                                    disabled={kbHistory.current.atOldest}
                                >
                                    <i class="bi bi-arrow-counterclockwise me-2" />
                                    Undo
                                </button>
                                <button
                                    class="btn btn-outline-secondary"
                                    onClick={() => {
                                        setKeyboardRaw(
                                            kbHistory.current.redo(),
                                        );
                                    }}
                                    disabled={kbHistory.current.atNewest}
                                >
                                    <i class="bi bi-arrow-clockwise me-2" />
                                    Redo
                                </button>
                            </div>
                            <div class="d-flex gap-2">
                                <button
                                    class={`btn btn-outline-primary ${moveMode ? "active" : ""}`}
                                    onClick={() => setMoveMode(!moveMode)}
                                    title="Toggle move mode"
                                    aria-pressed={moveMode}
                                >
                                    <i class="bi bi-arrows-move me-2" />
                                    Move Mode
                                </button>
                                <button
                                    class={`btn btn-outline-secondary ${
                                        showModmap ? "active" : ""
                                    }`}
                                    onClick={() => {
                                        const next = !showModmap;
                                        setShowModmap(next);
                                        if (!next) setPreviewModifier("normal");
                                    }}
                                    title="Show / Hide Modmap"
                                    aria-pressed={showModmap}
                                >
                                    <i class="bi bi-diagram-2 me-2" />
                                    Modmap
                                </button>
                                <button
                                    class="btn btn-outline-secondary"
                                    onClick={() => setShowKeyboardDialog(true)}
                                    title="Keyboard Settings"
                                >
                                    <i class="bi bi-gear-fill me-2" />
                                    Keyboard Settings
                                </button>
                            </div>
                        </div>
                        <hr />
                        {/* The keyboard itself is wider than a phone screen;
                            let it scroll horizontally instead of pushing the
                            whole page wider. */}
                        <div class="overflow-x-auto">
                            <div style={{ minWidth: "50rem" }}>
                                {keyboard.rows.map((row, i) => (
                                    <Row
                                        rowData={row}
                                        updateRow={(row) =>
                                            setKeyboard({
                                                ...keyboard,
                                                rows: keyboard.rows.map(
                                                    (r, j) =>
                                                        j === i ? row : r,
                                                ),
                                            })
                                        }
                                        deleteRow={() =>
                                            setKeyboard({
                                                ...keyboard,
                                                rows: keyboard.rows.filter(
                                                    (_, j) => j !== i,
                                                ),
                                            })
                                        }
                                        moveRow={(delta) => {
                                            const rows = [...keyboard.rows];
                                            const j = i + delta;
                                            if (j < 0 || j >= rows.length)
                                                return;
                                            const tmp = rows[i]!;
                                            rows[i] = rows[j]!;
                                            rows[j] = tmp;
                                            setKeyboard({
                                                ...keyboard,
                                                rows,
                                            });
                                        }}
                                        canMoveUp={i > 0}
                                        canMoveDown={
                                            i < keyboard.rows.length - 1
                                        }
                                        moveMode={moveMode}
                                        rowIndex={i}
                                        moveRowTo={(target) => {
                                            const rows = [...keyboard.rows];
                                            if (
                                                target < 0 ||
                                                target >= rows.length
                                            )
                                                return;
                                            const [r] = rows.splice(i, 1);
                                            rows.splice(target, 0, r!);
                                            setKeyboard({
                                                ...keyboard,
                                                rows,
                                            });
                                        }}
                                        moveKeyToRow={(
                                            keyIndex,
                                            toRowIndex,
                                            insertIndex,
                                        ) => {
                                            if (
                                                toRowIndex < 0 ||
                                                toRowIndex >=
                                                    keyboard.rows.length
                                            )
                                                return;
                                            const rows = keyboard.rows.map(
                                                (r) => ({
                                                    ...r,
                                                    keys: [...r.keys],
                                                }),
                                            );
                                            const source = rows[i];
                                            const target = rows[toRowIndex];
                                            if (
                                                source === undefined ||
                                                target === undefined
                                            )
                                                return;
                                            const [moved] = source.keys.splice(
                                                keyIndex,
                                                1,
                                            );
                                            if (moved === undefined) return;
                                            target.keys.splice(
                                                Math.min(
                                                    insertIndex,
                                                    target.keys.length,
                                                ),
                                                0,
                                                moved,
                                            );
                                            setKeyboard({
                                                ...keyboard,
                                                rows,
                                            });
                                        }}
                                        key={i}
                                        keyboardData={keyboard}
                                        previewModifier={previewModifier}
                                    />
                                ))}
                                {/* Add Row Button (drop target for
                                    deleting in move mode) */}
                                <button
                                    class={`btn ${
                                        moveMode
                                            ? "btn-outline-danger"
                                            : "btn-outline-success"
                                    } w-100 mt-3`}
                                    data-drop-delete={moveMode ? "" : undefined}
                                    onClick={() => {
                                        if (moveMode) return;
                                        setKeyboard({
                                            ...keyboard,
                                            rows: [...keyboard.rows, newRow()],
                                        });
                                    }}
                                >
                                    {moveMode ? (
                                        <>
                                            <i class="bi bi-trash3 me-2" />
                                            Drop here to delete
                                        </>
                                    ) : (
                                        <>
                                            <i class="bi bi-plus-lg me-2" />
                                            Add Row
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                {showModmap && (
                    <ModmapCard
                        keyboard={keyboard}
                        setKeyboard={setKeyboard}
                        previewModifier={previewModifier}
                        setPreviewModifier={setPreviewModifier}
                    />
                )}
                <ExportCard keyboard={keyboard} />
                <div class="mt-5 text-end">
                    <a href="https://github.com/lixquid/app-unexpected-keyboard-layout-editor">
                        <i class="bi bi-box-arrow-up-right me-2" />
                        Source code
                    </a>
                </div>
            </div>
            {showKeyboardDialog && (
                <KeyboardDialog
                    keyboard={keyboard}
                    setKeyboard={setKeyboard}
                    onClose={() => setShowKeyboardDialog(false)}
                />
            )}
        </>
    );
}
