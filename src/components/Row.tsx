import { useState } from "preact/hooks";
import {
    KeyboardData,
    PreviewModifier,
    RowData,
    getRowScale,
    newKey,
} from "../lib/data";
import { Key } from "./Key";
import { RowDialog } from "./RowDialog";

/** Props for the Row component */
export interface RowProps {
    /** The row data */
    rowData: RowData;
    /** Callback to update the row data */
    updateRow: (row: RowData) => void;
    /** Callback to delete the row */
    deleteRow: () => void;
    /** Callback to move the row up or down within the keyboard */
    moveRow: (delta: number) => void;
    /** Callback to move the row to an absolute index within the keyboard */
    moveRowTo: (target: number) => void;
    /** Callback to move one of this row's keys to another row; the insert
     * index is clamped to the target row's length (append when out of
     * range) */
    moveKeyToRow: (
        keyIndex: number,
        toRowIndex: number,
        insertIndex: number,
    ) => void;
    /** If the row has a position above it */
    canMoveUp: boolean;
    /** If the row has a position below it */
    canMoveDown: boolean;
    /** If move mode is enabled */
    moveMode: boolean;
    /** The index of this row within the keyboard */
    rowIndex: number;
    /** The entire keyboard data */
    keyboardData: KeyboardData;
    /** The modifier simulated by the layout preview */
    previewModifier: PreviewModifier;
}

/** A single row on the keyboard that supports editing */
export function Row(props: RowProps) {
    const [showEditDialog, setShowEditDialog] = useState(false);

    /** Starts a pointer-based drag to reorder this row. */
    function handleRowDragStart(e: PointerEvent) {
        const handle = e.currentTarget as HTMLElement;
        const myRow = handle.closest("[data-row-index]");
        handle.classList.add("drag-source");
        let last: HTMLElement | null = null;
        const move = (ev: PointerEvent) => {
            const point = document.elementFromPoint(ev.clientX, ev.clientY);
            const hit = point?.closest(
                "[data-row-index]",
            ) as HTMLElement | null;
            /* Rows reorder within the keyboard; the "Drop here to delete"
               button (move mode only) deletes the dragged row. */
            const target =
                hit !== null && hit !== myRow
                    ? hit
                    : (point?.closest(
                          "[data-drop-delete]",
                      ) as HTMLElement | null);
            if (target === last) return;
            last?.classList.remove("drop-target");
            target?.classList.add("drop-target");
            last = target;
        };
        const finish = () => {
            document.removeEventListener("pointermove", move);
            document.removeEventListener("pointerup", finish);
            document.removeEventListener("pointercancel", finish);
            handle.classList.remove("drag-source");
            const t = last;
            last = null;
            t?.classList.remove("drop-target");
            if (t !== null) {
                if (t.hasAttribute("data-drop-delete")) props.deleteRow();
                else if (t.dataset["rowIndex"] !== undefined)
                    props.moveRowTo(Number(t.dataset["rowIndex"]));
            }
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", finish);
        document.addEventListener("pointercancel", finish);
    }

    return (
        <div
            class="row g-0"
            data-row-index={props.rowIndex}
            style={{ marginTop: props.rowData.shift * 5 + 0.2 + "rem" }}
        >
            <div
                class="col overflow-hidden text-nowrap"
                style={{ height: props.rowData.height * 5 + "rem" }}
            >
                {props.rowData.keys.map((key, j) => (
                    <Key
                        keyData={key}
                        updateKey={(key) =>
                            props.updateRow({
                                ...props.rowData,
                                keys: props.rowData.keys.map((k, l) =>
                                    l === j ? key : k,
                                ),
                            })
                        }
                        deleteKey={() =>
                            props.updateRow({
                                ...props.rowData,
                                keys: props.rowData.keys.filter(
                                    (_, k) => k !== j,
                                ),
                            })
                        }
                        moveKey={(delta) => {
                            const keys = [...props.rowData.keys];
                            const l = j + delta;
                            if (l < 0 || l >= keys.length) return;
                            const tmp = keys[j]!;
                            keys[j] = keys[l]!;
                            keys[l] = tmp;
                            props.updateRow({ ...props.rowData, keys });
                        }}
                        canMoveLeft={j > 0}
                        canMoveRight={j < props.rowData.keys.length - 1}
                        moveMode={props.moveMode}
                        keyIndex={j}
                        rowScale={getRowScale(props.rowData)}
                        moveKeyTo={(target) => {
                            const keys = [...props.rowData.keys];
                            if (target < 0 || target >= keys.length) return;
                            const [k] = keys.splice(j, 1);
                            keys.splice(target, 0, k!);
                            props.updateRow({ ...props.rowData, keys });
                        }}
                        moveKeyToRow={props.moveKeyToRow}
                        keyboardData={props.keyboardData}
                        previewModifier={props.previewModifier}
                    />
                ))}
            </div>
            <div class="col-auto d-flex justify-content-center align-items-center ps-2">
                {props.moveMode ? (
                    /* Row Grab Handle (move mode) */
                    <button
                        type="button"
                        class="move-handle"
                        onPointerDown={handleRowDragStart}
                        title="Drag to reorder row"
                    >
                        <i class="bi bi-grip-horizontal" />
                    </button>
                ) : (
                    <>
                        {/* Add Key Button */}
                        <button
                            class="btn btn-outline-success"
                            onClick={() =>
                                props.updateRow({
                                    ...props.rowData,
                                    keys: [...props.rowData.keys, newKey()],
                                })
                            }
                            title="Add Key"
                        >
                            <i class="bi bi-plus-lg" />
                        </button>
                        {/* Row Settings Button */}
                        <button
                            class="btn btn-outline-secondary ms-2"
                            onClick={() => setShowEditDialog(true)}
                            title="Row Settings"
                        >
                            <i class="bi bi-gear-fill" />
                        </button>
                    </>
                )}
            </div>
            {/* Row Settings Dialog */}
            {showEditDialog && (
                <RowDialog
                    rowData={props.rowData}
                    updateRow={props.updateRow}
                    deleteRow={props.deleteRow}
                    moveRow={props.moveRow}
                    canMoveUp={props.canMoveUp}
                    canMoveDown={props.canMoveDown}
                    onClose={() => setShowEditDialog(false)}
                />
            )}
        </div>
    );
}
