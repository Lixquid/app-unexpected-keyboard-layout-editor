import { useState } from "preact/hooks";
import { RowData } from "../lib/data";
import { Modal } from "./Modal";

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

    return (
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
                                props.updateRow({
                                    ...props.rowData,
                                    height: height / 100,
                                    shift: shift / 100,
                                });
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
                                parseInt((e.target as HTMLInputElement).value),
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
                                parseInt((e.target as HTMLInputElement).value),
                            )
                        }
                    />
                    <span class="input-group-text">%</span>
                </div>
            </div>
        </Modal>
    );
}
