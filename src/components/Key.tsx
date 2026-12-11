import { useMemo, useState } from "preact/hooks";
import {
    KeyData,
    KeyboardData,
    PreviewModifier,
    getKeyboardWidth,
    getPreviewLegend,
} from "../lib/data";
import { KeyDialog } from "./KeyDialog";
import { KeyLegend } from "./KeyLegend";

/** Props for the Key component */
export interface KeyProps {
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
    /** If move mode is enabled */
    moveMode: boolean;
    /** The index of this key within its row */
    keyIndex: number;
    /** Callback to move the key to an absolute index within its row */
    moveKeyTo: (target: number) => void;
    /** Width multiplier applied by the containing row's scale (1 if none) */
    rowScale: number;
    /** The modifier simulated by the layout preview */
    previewModifier: PreviewModifier;
    /** The entire keyboard data */
    keyboardData: KeyboardData;
}

/** A single key on the keyboard that supports editing */
export function Key(props: KeyProps) {
    const [dialogOpen, setDialogOpen] = useState(false);

    const keyboardWidth = useMemo(
        () => getKeyboardWidth(props.keyboardData),
        [props.keyboardData],
    );

    /** Starts a pointer-based drag to reorder this key within its row. */
    function handleKeyDragStart(e: PointerEvent) {
        if (!props.moveMode || e.button !== 0) return;
        const btn = e.currentTarget as HTMLElement;
        const myRow = btn.closest("[data-row-index]");
        btn.classList.add("drag-source");
        let last: HTMLElement | null = null;
        const move = (ev: PointerEvent) => {
            const point = document.elementFromPoint(ev.clientX, ev.clientY);
            const hit = point?.closest(
                "[data-key-index]",
            ) as HTMLElement | null;
            /* Keys reorder within their row; the "Drop here to delete"
               button (move mode only) deletes the dragged key. */
            const target =
                hit !== null &&
                hit !== btn &&
                hit.closest("[data-row-index]") === myRow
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
            btn.classList.remove("drag-source");
            const t = last;
            last = null;
            t?.classList.remove("drop-target");
            if (t !== null) {
                if (t.hasAttribute("data-drop-delete")) props.deleteKey();
                else if (t.dataset["keyIndex"] !== undefined)
                    props.moveKeyTo(Number(t.dataset["keyIndex"]));
            }
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", finish);
        document.addEventListener("pointercancel", finish);
    }

    return (
        <>
            <button
                class={`btn btn-secondary position-relative h-100${
                    props.moveMode ? " move-draggable" : ""
                }`}
                data-key-index={props.keyIndex}
                onPointerDown={handleKeyDragStart}
                onClick={() => {
                    if (!props.moveMode) setDialogOpen(true);
                }}
                style={{
                    width:
                        ((props.keyData.width * props.rowScale) /
                            keyboardWidth) *
                            100 +
                        "%",
                    marginLeft:
                        (props.keyData.shift / keyboardWidth) * 100 + "%",
                }}
            >
                <KeyLegend
                    legend={getPreviewLegend(
                        props.keyData,
                        props.keyboardData.modmap,
                        props.previewModifier,
                    )}
                />
                {props.keyData.indication && (
                    <div class="position-absolute bottom-0 start-50 translate-middle-x small text-body-secondary text-nowrap">
                        {props.keyData.indication}
                    </div>
                )}
                {props.keyData.key1 && (
                    <KeyLegend
                        legend={props.keyData.key1}
                        class="position-absolute top-0 start-0 px-1"
                    />
                )}
                {props.keyData.key2 && (
                    <KeyLegend
                        legend={props.keyData.key2}
                        class="position-absolute top-0 end-0 px-1"
                    />
                )}
                {props.keyData.key3 && (
                    <KeyLegend
                        legend={props.keyData.key3}
                        class="position-absolute bottom-0 start-0 px-1"
                    />
                )}
                {props.keyData.key4 && (
                    <KeyLegend
                        legend={props.keyData.key4}
                        class="position-absolute bottom-0 end-0 px-1"
                    />
                )}
                {props.keyData.key5 && (
                    <KeyLegend
                        legend={props.keyData.key5}
                        class="position-absolute top-50 start-0 translate-middle-y px-1"
                    />
                )}
                {props.keyData.key6 && (
                    <KeyLegend
                        legend={props.keyData.key6}
                        class="position-absolute top-50 end-0 translate-middle-y px-1"
                    />
                )}
                {props.keyData.key7 && (
                    <KeyLegend
                        legend={props.keyData.key7}
                        class="position-absolute top-0 start-50 translate-middle-x px-1"
                    />
                )}
                {props.keyData.key8 && (
                    <KeyLegend
                        legend={props.keyData.key8}
                        class="position-absolute bottom-0 start-50 translate-middle-x px-1"
                    />
                )}
            </button>
            {dialogOpen && (
                <KeyDialog
                    keyData={props.keyData}
                    updateKey={props.updateKey}
                    deleteKey={props.deleteKey}
                    moveKey={props.moveKey}
                    canMoveLeft={props.canMoveLeft}
                    canMoveRight={props.canMoveRight}
                    onClose={() => setDialogOpen(false)}
                />
            )}
        </>
    );
}
