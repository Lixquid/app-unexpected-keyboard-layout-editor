import { useEffect, useState } from "preact/hooks";
import { KeyData, parseKeyClipboard } from "../lib/data";
import { KeyInput } from "./KeyInput";
import { KeyLegend } from "./KeyLegend";
import { Modal } from "./Modal";
import { Toast } from "./Toast";

/** Props for the KeyDialog component */
export interface KeyDialogProps {
    /** The key data */
    keyData: KeyData;
    /** Callback to update the key data */
    updateKey: (key: KeyData) => void;
    /** Callback to delete the key */
    deleteKey: () => void;
    /** Callback to move the key left or right within its row */
    moveKey: (delta: number) => void;
    /** If the key has a position to its left */
    canMoveLeft: boolean;
    /** If the key has a position to its right */
    canMoveRight: boolean;
    /** Callback to close the dialog */
    onClose: () => void;
}

/* Direction-slot permutations for the Actions menu. Slots are numbered as
 * the keyboard numbers them (and as the app's key1-key8 attributes):
 *   1 7 2
 *   5 0 6
 *   3 8 4
 * Each entry is the source slot index (0-based, slot n = index n-1) the
 * target slot takes its value from. */
const ROTATE_CW = [2, 0, 3, 1, 7, 6, 4, 5];
const ROTATE_CCW = [1, 3, 0, 2, 6, 7, 5, 4];
const FLIP_HORIZONTAL = [1, 0, 3, 2, 5, 4, 6, 7];
const FLIP_VERTICAL = [2, 3, 0, 1, 4, 5, 7, 6];

/** A dialog for editing a single key on the keyboard */
export function KeyDialog(props: KeyDialogProps) {
    const [shift, setShift] = useState(props.keyData.shift * 100);
    const [width, setWidth] = useState(props.keyData.width * 100);
    const [key0, setKey0] = useState(props.keyData.key0);
    const [key1, setKey1] = useState(props.keyData.key1);
    const [key2, setKey2] = useState(props.keyData.key2);
    const [key3, setKey3] = useState(props.keyData.key3);
    const [key4, setKey4] = useState(props.keyData.key4);
    const [key5, setKey5] = useState(props.keyData.key5);
    const [key6, setKey6] = useState(props.keyData.key6);
    const [key7, setKey7] = useState(props.keyData.key7);
    const [key8, setKey8] = useState(props.keyData.key8);
    const [anticircle, setAnticircle] = useState(props.keyData.anticircle);
    const [indication, setIndication] = useState(
        props.keyData.indication ?? "",
    );

    const [showCornerKeys, setShowCornerKeys] = useState(false);
    const [showEdgeKeys, setShowEdgeKeys] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);
    // Whether the key already had an anticircle value when the dialog was
    // opened; the anticircle button shows if it did, or if Advanced is open.
    const [hadAnticircle] = useState(props.keyData.anticircle !== "");
    const [toast, setToast] = useState<{
        message: string;
        variant?: "normal" | "error";
    } | null>(null);
    const [selectedRegion, setSelectedRegion] = useState<
        | "key0"
        | "key1"
        | "key2"
        | "key3"
        | "key4"
        | "key5"
        | "key6"
        | "key7"
        | "key8"
        | "anticircle"
    >("key0");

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

    /** Builds a key from the dialog's current values. */
    function currentKey(): KeyData {
        return {
            ...props.keyData,
            shift: shift / 100,
            width: width / 100,
            key0,
            key1,
            key2,
            key3,
            key4,
            key5,
            key6,
            key7,
            key8,
            anticircle,
            indication: indication !== "" ? indication : undefined,
        };
    }

    /** Copy this key to the clipboard as JSON. */
    function copyKey() {
        navigator.clipboard.writeText(JSON.stringify(currentKey()));
        showToast("Key copied");
    }

    /** Replace this key with the JSON currently on the clipboard. */
    async function pasteKey() {
        let text: string;
        try {
            text = await navigator.clipboard.readText();
        } catch {
            showToast("Could not read the clipboard.", "error");
            return;
        }
        const key = parseKeyClipboard(text);
        if (key === undefined) {
            showToast("Clipboard does not contain valid key data.", "error");
            return;
        }
        // Reflect the pasted key in the dialog.
        setShift(key.shift * 100);
        setWidth(key.width * 100);
        setKey0(key.key0);
        setKey1(key.key1);
        setKey2(key.key2);
        setKey3(key.key3);
        setKey4(key.key4);
        setKey5(key.key5);
        setKey6(key.key6);
        setKey7(key.key7);
        setKey8(key.key8);
        setAnticircle(key.anticircle);
        setIndication(key.indication ?? "");
        props.updateKey(key);
        showToast("Key replaced");
    }

    /** Rearranges the eight direction values (key1-key8) in place, per the
     * given permutation; the main value (key0) and anticircle are not
     * affected. */
    function applyDirectionPermutation(src: number[]) {
        const cur = [key1, key2, key3, key4, key5, key6, key7, key8];
        const at = (i: number) => cur[src[i] ?? 0] ?? "";
        setKey1(at(0));
        setKey2(at(1));
        setKey3(at(2));
        setKey4(at(3));
        setKey5(at(4));
        setKey6(at(5));
        setKey7(at(6));
        setKey8(at(7));
    }

    return (
        <>
            <Modal
                title="Edit Key"
                onClose={props.onClose}
                footer={
                    <div class="d-flex justify-content-between w-100">
                        {/* Key Settings Dropdown */}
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
                                            props.canMoveLeft ? "" : "disabled"
                                        }`}
                                        onClick={() => {
                                            props.moveKey(-1);
                                            props.onClose();
                                        }}
                                    >
                                        Move Left
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class={`dropdown-item ${
                                            props.canMoveRight ? "" : "disabled"
                                        }`}
                                        onClick={() => {
                                            props.moveKey(1);
                                            props.onClose();
                                        }}
                                    >
                                        Move Right
                                    </button>
                                </li>
                                <li>
                                    <hr class="dropdown-divider" />
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class="dropdown-item"
                                        onClick={copyKey}
                                    >
                                        Copy
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class="dropdown-item"
                                        onClick={() => void pasteKey()}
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
                                        class="dropdown-item"
                                        onClick={() =>
                                            applyDirectionPermutation(ROTATE_CW)
                                        }
                                    >
                                        Rotate CW
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class="dropdown-item"
                                        onClick={() =>
                                            applyDirectionPermutation(
                                                ROTATE_CCW,
                                            )
                                        }
                                    >
                                        Rotate CCW
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class="dropdown-item"
                                        onClick={() =>
                                            applyDirectionPermutation(
                                                FLIP_HORIZONTAL,
                                            )
                                        }
                                    >
                                        Flip Horizontal
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        class="dropdown-item"
                                        onClick={() =>
                                            applyDirectionPermutation(
                                                FLIP_VERTICAL,
                                            )
                                        }
                                    >
                                        Flip Vertical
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
                                            props.deleteKey();
                                            props.onClose();
                                        }}
                                    >
                                        Delete Key
                                    </button>
                                </li>
                            </ul>
                        </div>
                        <div>
                            {/* Save Button */}
                            <button
                                class="btn btn-primary me-2"
                                onClick={() => {
                                    props.updateKey({
                                        ...props.keyData,
                                        shift: shift / 100,
                                        width: width / 100,
                                        key0,
                                        key1,
                                        key2,
                                        key3,
                                        key4,
                                        key5,
                                        key6,
                                        key7,
                                        key8,
                                        anticircle,
                                        indication:
                                            indication !== ""
                                                ? indication
                                                : undefined,
                                    });
                                    props.onClose();
                                }}
                            >
                                Save
                            </button>
                            {/* Cancel Button */}
                            <button
                                class="btn btn-secondary"
                                onClick={props.onClose}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                }
            >
                <>
                    <p class="mb-1">Select a region to edit.</p>
                    <p>
                        The center key is sent when tapping the key, and the
                        surrounding keys are sent when swiping in the direction
                        of those regions.
                    </p>
                    <div class="d-flex justify-content-center mb-3">
                        <div
                            style={{
                                position: "relative",
                                aspectRatio: "1.25/1",
                                width: "20em",
                            }}
                        >
                            <button
                                class={`btn btn-secondary position-absolute ${
                                    selectedRegion === "key0" ? "active" : ""
                                }`}
                                style={{
                                    top: "30%",
                                    left: "30%",
                                    width: "40%",
                                    height: "40%",
                                }}
                                onClick={() => setSelectedRegion("key0")}
                                title="Tap Input"
                            >
                                <KeyLegend legend={key0} />
                            </button>
                            <button
                                class={`btn btn-secondary position-absolute ${
                                    selectedRegion === "key1" ? "active" : ""
                                }`}
                                style={{
                                    top: "0%",
                                    left: "0%",
                                    width: "25%",
                                    height: "25%",
                                }}
                                onClick={() => setSelectedRegion("key1")}
                                title="Swipe Up-Left Input"
                            >
                                <KeyLegend legend={key1} />
                            </button>
                            <button
                                class={`btn btn-secondary position-absolute ${
                                    selectedRegion === "key2" ? "active" : ""
                                }`}
                                style={{
                                    top: "0%",
                                    right: "0%",
                                    width: "25%",
                                    height: "25%",
                                }}
                                onClick={() => setSelectedRegion("key2")}
                                title="Swipe Up-Right Input"
                            >
                                <KeyLegend legend={key2} />
                            </button>
                            <button
                                class={`btn btn-secondary position-absolute ${
                                    selectedRegion === "key3" ? "active" : ""
                                }`}
                                style={{
                                    bottom: "0%",
                                    left: "0%",
                                    width: "25%",
                                    height: "25%",
                                }}
                                onClick={() => setSelectedRegion("key3")}
                                title="Swipe Down-Left Input"
                            >
                                <KeyLegend legend={key3} />
                            </button>
                            <button
                                class={`btn btn-secondary position-absolute ${
                                    selectedRegion === "key4" ? "active" : ""
                                }`}
                                style={{
                                    bottom: "0%",
                                    right: "0%",
                                    width: "25%",
                                    height: "25%",
                                }}
                                onClick={() => setSelectedRegion("key4")}
                                title="Swipe Down-Right Input"
                            >
                                <KeyLegend legend={key4} />
                            </button>
                            <button
                                class={`btn btn-secondary position-absolute ${
                                    selectedRegion === "key5" ? "active" : ""
                                }`}
                                style={{
                                    left: "0%",
                                    top: "30%",
                                    width: "25%",
                                    height: "40%",
                                }}
                                onClick={() => setSelectedRegion("key5")}
                                title="Swipe Left Input"
                            >
                                <KeyLegend legend={key5} />
                            </button>
                            <button
                                class={`btn btn-secondary position-absolute ${
                                    selectedRegion === "key6" ? "active" : ""
                                }`}
                                style={{
                                    right: "0%",
                                    top: "30%",
                                    width: "25%",
                                    height: "40%",
                                }}
                                onClick={() => setSelectedRegion("key6")}
                                title="Swipe Right Input"
                            >
                                <KeyLegend legend={key6} />
                            </button>
                            <button
                                class={`btn btn-secondary position-absolute ${
                                    selectedRegion === "key7" ? "active" : ""
                                }`}
                                style={{
                                    top: "0%",
                                    left: "30%",
                                    width: "40%",
                                    height: "25%",
                                }}
                                onClick={() => setSelectedRegion("key7")}
                                title="Swipe Up Input"
                            >
                                <KeyLegend legend={key7} />
                            </button>
                            <button
                                class={`btn btn-secondary position-absolute ${
                                    selectedRegion === "key8" ? "active" : ""
                                }`}
                                style={{
                                    bottom: "0%",
                                    left: "30%",
                                    width: "40%",
                                    height: "25%",
                                }}
                                onClick={() => setSelectedRegion("key8")}
                                title="Swipe Down Input"
                            >
                                <KeyLegend legend={key8} />
                            </button>
                        </div>
                    </div>
                    {(hadAnticircle || showAdvanced) && (
                        <div class="d-flex justify-content-center align-items-center gap-2 mb-3">
                            {/* Anticircle Gesture Input */}
                            <span class="text-body-secondary">
                                Anti-clockwise gesture
                            </span>
                            <button
                                class={`btn btn-secondary anticircle-button ${
                                    selectedRegion === "anticircle"
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() => setSelectedRegion("anticircle")}
                                title="Anti-clockwise Circle Input"
                            >
                                <KeyLegend legend={anticircle} />
                            </button>
                        </div>
                    )}

                    <div class="mb-3">
                        <KeyInput
                            input={
                                selectedRegion === "key0"
                                    ? key0
                                    : selectedRegion === "key1"
                                      ? key1
                                      : selectedRegion === "key2"
                                        ? key2
                                        : selectedRegion === "key3"
                                          ? key3
                                          : selectedRegion === "key4"
                                            ? key4
                                            : selectedRegion === "key5"
                                              ? key5
                                              : selectedRegion === "key6"
                                                ? key6
                                                : selectedRegion === "key7"
                                                  ? key7
                                                  : selectedRegion === "key8"
                                                    ? key8
                                                    : selectedRegion ===
                                                        "anticircle"
                                                      ? anticircle
                                                      : ""
                            }
                            updateInput={(value) => {
                                switch (selectedRegion) {
                                    case "key0":
                                        setKey0(value);
                                        break;
                                    case "key1":
                                        setKey1(value);
                                        break;
                                    case "key2":
                                        setKey2(value);
                                        break;
                                    case "key3":
                                        setKey3(value);
                                        break;
                                    case "key4":
                                        setKey4(value);
                                        break;
                                    case "key5":
                                        setKey5(value);
                                        break;
                                    case "key6":
                                        setKey6(value);
                                        break;
                                    case "key7":
                                        setKey7(value);
                                        break;
                                    case "key8":
                                        setKey8(value);
                                        break;
                                    case "anticircle":
                                        setAnticircle(value);
                                        break;
                                }
                            }}
                        />
                    </div>

                    <button
                        class="btn btn-outline-secondary dropdown-toggle"
                        onClick={() => setShowAdvanced(!showAdvanced)}
                    >
                        {showAdvanced ? "Hide" : "Show"} Advanced
                    </button>
                    {/* Advanced Options */}
                    {showAdvanced && (
                        <>
                            <div class="mb-3">
                                <label class="form-label" for="width-input">
                                    Key Width
                                </label>
                                <div class="input-group">
                                    <input
                                        id="width-input"
                                        class="form-control"
                                        type="number"
                                        min="0"
                                        max="1000"
                                        step="1"
                                        value={width}
                                        onInput={(e) =>
                                            setWidth(
                                                parseInt(
                                                    (
                                                        e.target as HTMLInputElement
                                                    ).value,
                                                ),
                                            )
                                        }
                                    />
                                    <span class="input-group-text">%</span>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label" for="shift-input">
                                    Offset
                                </label>
                                <div class="input-group">
                                    <input
                                        id="shift-input"
                                        class="form-control"
                                        type="number"
                                        min="0"
                                        max="1000"
                                        step="1"
                                        value={shift}
                                        onInput={(e) =>
                                            setShift(
                                                parseInt(
                                                    (
                                                        e.target as HTMLInputElement
                                                    ).value,
                                                ),
                                            )
                                        }
                                    />
                                    <span class="input-group-text">%</span>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label
                                    class="form-label"
                                    for="indication-input"
                                >
                                    Indication
                                </label>
                                <input
                                    id="indication-input"
                                    class="form-control"
                                    type="text"
                                    value={indication}
                                    onInput={(e) =>
                                        setIndication(
                                            (e.target as HTMLInputElement)
                                                .value,
                                        )
                                    }
                                />
                                <div class="form-text">
                                    An extra label shown under the main label,
                                    for example "ABC" on a 2A typing key.
                                </div>
                            </div>
                        </>
                    )}
                    {key8.trim() !== "" && indication.trim() !== "" && (
                        <div class="text-warning mt-3">
                            <i class="bi bi-exclamation-triangle-fill me-2" />
                            The indication overlaps the swipe down (bottom) key.
                        </div>
                    )}
                </>
            </Modal>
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
