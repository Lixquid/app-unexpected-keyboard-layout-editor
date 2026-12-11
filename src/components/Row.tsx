import { useState } from "preact/hooks";
import { KeyboardData, RowData, newKey } from "../lib/data";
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
    /** If the row has a position above it */
    canMoveUp: boolean;
    /** If the row has a position below it */
    canMoveDown: boolean;
    /** The entire keyboard data */
    keyboardData: KeyboardData;
}

/** A single row on the keyboard that supports editing */
export function Row(props: RowProps) {
    const [showEditDialog, setShowEditDialog] = useState(false);

    return (
        <div
            class="row g-0"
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
                        keyboardData={props.keyboardData}
                    />
                ))}
            </div>
            <div class="col-auto d-flex justify-content-center align-items-center ps-2">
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
                    class="btn btn-outline-primary ms-2"
                    onClick={() => setShowEditDialog(true)}
                    title="Row Settings"
                >
                    <i class="bi bi-gear-fill" />
                </button>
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
