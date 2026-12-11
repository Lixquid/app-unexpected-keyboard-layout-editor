import { useEffect, useState } from "preact/hooks";
import { RowData, getRowScale, parseRowClipboard } from "../lib/data";
import { Modal } from "./Modal";
import { Toast } from "./Toast";

/** Props for the RowDialog component */
export interface RowDialogProps {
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
    /** Callback to close the dialog */
    onClose: () => void;
}

/** Dialog to edit or delete a row's metadata */
export function RowDialog(props: RowDialogProps) {
    const [height, setHeight] = useState(props.rowData.height * 100);
    const [shift, setShift] = useState(props.rowData.shift * 100);
    const [scale, setScale] = useState<number | undefined>(props.rowData.scale);
    const [showAdvanced, setShowAdvanced] = useState(
        props.rowData.scale !== undefined,
    );
    const [confirmBake, setConfirmBake] = useState(false);
    const [toast, setToast] = useState<{
        message: string;
        variant?: "normal" | "error";
    } | null>(null);

    // Auto-dismiss the toast.
    useEffect(() => {
        if (toast === null) return;
        const timer = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    /** Shows a toast at the bottom of the screen. */
    function showToast(message: string, variant?: "normal" | "error") {
        setToast({ message, variant });
    }

    /** Builds a row from the dialog's current values. */
    function currentRow(): RowData {
        return {
            ...props.rowData,
            height: height / 100,
            shift: shift / 100,
            scale,
        };
    }

    /** Applies the row's scale to the key widths and removes the scale. */
    function bakeScale() {
        const row = currentRow();
        const s = getRowScale(row);
        props.updateRow({
            ...row,
            scale: undefined,
            keys: row.keys.map((key) => ({
                ...key,
                width: Math.round(key.width * s * 10000) / 10000,
            })),
        });
        setScale(undefined);
        setConfirmBake(false);
        showToast("Key scaling applied");
    }

    /** Copy this row to the clipboard as JSON. */
    function copyRow() {
        navigator.clipboard.writeText(JSON.stringify(currentRow()));
        showToast("Row copied");
    }

    /** Replace this row with the JSON currently on the clipboard. */
    async function pasteRow() {
        let text: string;
        try {
            text = await navigator.clipboard.readText();
        } catch {
            showToast("Could not read the clipboard.", "error");
            return;
        }
        const row = parseRowClipboard(text);
        if (row === undefined) {
            showToast("Clipboard does not contain valid row data.", "error");
            return;
        }
        // Reflect the pasted row in the dialog.
        setHeight(row.height * 100);
        setShift(row.shift * 100);
        setScale(row.scale);
        props.updateRow(row);
        showToast("Row replaced");
    }

    return (
        <>
            <Modal
                title="Edit Row"
                onClose={props.onClose}
                footer={
                    <div class="d-flex justify-content-between w-100">
                        {/* Row Settings Dropdown */}
                        <div class="dropdown">
                            <button
                                type="button"
                                class="btn btn-outline-secondary dropdown-toggle"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                Actions
                            </button>
                            <ul class="dropdown-menu">
                                <li>
                                    <button
                                        type="button"
                                        class={`dropdown-item ${
                                            props.canMoveUp ? "" : "disabled"
                                        }`}
                                        onClick={() => {
                                            props.moveRow(-1);
                                            props.onClose();
                                        }}
                                    >
                                        Move Up
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class={`dropdown-item ${
                                            props.canMoveDown ? "" : "disabled"
                                        }`}
                                        onClick={() => {
                                            props.moveRow(1);
                                            props.onClose();
                                        }}
                                    >
                                        Move Down
                                    </button>
                                </li>
                                <li>
                                    <hr class="dropdown-divider" />
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class="dropdown-item"
                                        onClick={copyRow}
                                    >
                                        Copy
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class="dropdown-item"
                                        onClick={() => void pasteRow()}
                                    >
                                        Paste
                                    </button>
                                </li>
                                <li>
                                    <hr class="dropdown-divider" />
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class={`dropdown-item ${
                                            scale === undefined
                                                ? "disabled"
                                                : ""
                                        }`}
                                        onClick={() => setConfirmBake(true)}
                                    >
                                        Apply key scaling
                                    </button>
                                </li>
                                <li>
                                    <hr class="dropdown-divider" />
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class="dropdown-item text-danger"
                                        onClick={() => {
                                            props.deleteRow();
                                            props.onClose();
                                        }}
                                    >
                                        Delete Row
                                    </button>
                                </li>
                            </ul>
                        </div>
                        <div>
                            {/* Save Row Button */}
                            <button
                                class="btn btn-primary"
                                onClick={() => {
                                    props.updateRow(currentRow());
                                    props.onClose();
                                }}
                            >
                                Save
                            </button>
                            {/* Cancel Button */}
                            <button
                                class="btn btn-secondary ms-2"
                                onClick={props.onClose}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                }
            >
                <div class="mb-3">
                    {/* Row Height Setting */}
                    <label class="form-label" for="row-height-input">
                        Row Height
                    </label>
                    <div class="input-group">
                        <input
                            id="row-height-input"
                            class="form-control"
                            type="number"
                            min="10"
                            step="1"
                            value={height}
                            onInput={(e) =>
                                setHeight(
                                    parseInt(
                                        (e.target as HTMLInputElement).value,
                                    ),
                                )
                            }
                        />
                        <span class="input-group-text">%</span>
                    </div>
                </div>
                <div class="mb-3">
                    {/* Row Shift Setting */}
                    <label class="form-label" for="row-shift-input">
                        Row Top Padding
                    </label>
                    <div class="input-group">
                        <input
                            id="row-shift-input"
                            class="form-control"
                            type="number"
                            min="0"
                            step="1"
                            value={shift}
                            onInput={(e) =>
                                setShift(
                                    parseInt(
                                        (e.target as HTMLInputElement).value,
                                    ),
                                )
                            }
                        />
                        <span class="input-group-text">%</span>
                    </div>
                </div>
                <button
                    class="btn btn-outline-secondary dropdown-toggle"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                >
                    {showAdvanced ? "Hide" : "Show"} Advanced
                </button>
                {showAdvanced && (
                    <div class="mt-3">
                        {/* Row Scale Setting */}
                        <div class="form-check form-switch">
                            <input
                                id="row-scale-input"
                                class="form-check-input"
                                type="checkbox"
                                checked={scale !== undefined}
                                onChange={(e) =>
                                    setScale(
                                        (e.target as HTMLInputElement).checked
                                            ? 10
                                            : undefined,
                                    )
                                }
                            />
                            <label
                                class="form-check-label"
                                for="row-scale-input"
                            >
                                Scale row to fit
                            </label>
                            <div class="form-text">
                                Scales every key's width proportionally so the
                                row totals the given number of key units. Key
                                padding isn't scaled, so rows with padded keys
                                may total slightly more or less.
                                <div class="input-group">
                                    <input
                                        id="row-scale-value-input"
                                        class="form-control"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={scale}
                                        onInput={(e) =>
                                            setScale(
                                                parseFloat(
                                                    (
                                                        e.target as HTMLInputElement
                                                    ).value,
                                                ),
                                            )
                                        }
                                        disabled={scale === undefined}
                                    />
                                    <span class="input-group-text">keys</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
            {confirmBake && (
                <Modal
                    title="Apply key scaling"
                    onClose={() => setConfirmBake(false)}
                    footer={
                        <>
                            <button
                                type="button"
                                class="btn btn-primary me-2"
                                onClick={bakeScale}
                            >
                                Apply
                            </button>
                            <button
                                type="button"
                                class="btn btn-secondary"
                                onClick={() => setConfirmBake(false)}
                            >
                                Cancel
                            </button>
                        </>
                    }
                >
                    <p>
                        Multiply every key's width by{" "}
                        <strong>
                            {Math.round(getRowScale(currentRow()) * 1000) /
                                1000}
                        </strong>
                        , to force the row to be{" "}
                        <strong>{scale} keys wide</strong>?
                    </p>
                    <p class="text-body-secondary mb-0">
                        (Key padding is unaffected.)
                    </p>
                </Modal>
            )}
            {toast !== null && (
                <Toast
                    message={toast.message}
                    variant={toast.variant}
                    onClose={() => setToast(null)}
                />
            )}
        </>
    );
}
