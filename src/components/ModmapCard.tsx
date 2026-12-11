import { useState } from "preact/hooks";
import {
    KeyboardData,
    ModmapEntry,
    ModmapModifier,
    PreviewModifier,
    modmapModifiers,
} from "../lib/data";
import { KeyInput } from "./KeyInput";

/** Props for the ModmapCard component */
export interface ModmapCardProps {
    /** The keyboard data */
    keyboard: KeyboardData;
    /** Callback to update the keyboard data */
    setKeyboard: (keyboard: KeyboardData) => void;
    /** The modifier currently simulated by the keyboard preview */
    previewModifier: PreviewModifier;
    /** Callback to change the simulated preview modifier */
    setPreviewModifier: (modifier: PreviewModifier) => void;
}

/** Display names for the modifiers. */
const modifierLabels: Record<"normal" | ModmapModifier, string> = {
    normal: "Normal",
    shift: "Shift",
    ctrl: "Ctrl",
    fn: "Fn",
};

/** A card for editing the keyboard's modmap, with a modifier preview
 * selector for the keyboard layout above. */
export function ModmapCard(props: ModmapCardProps) {
    const [tab, setTab] = useState<ModmapModifier>("shift");

    /** Replaces the entry at the given index. */
    function updateEntry(index: number, patch: Partial<ModmapEntry>) {
        props.setKeyboard({
            ...props.keyboard,
            modmap: props.keyboard.modmap.map((entry, i) =>
                i === index ? { ...entry, ...patch } : entry,
            ),
        });
    }

    /** Removes the entry at the given index. */
    function removeEntry(index: number) {
        props.setKeyboard({
            ...props.keyboard,
            modmap: props.keyboard.modmap.filter((_, i) => i !== index),
        });
    }

    /** Appends an empty entry for the currently selected modifier. */
    function addEntry() {
        props.setKeyboard({
            ...props.keyboard,
            modmap: [
                ...props.keyboard.modmap,
                { modifier: tab, from: "", to: "" },
            ],
        });
    }

    return (
        <div class="card mt-5">
            <div class="card-header">
                <h4 class="card-title mb-0">Modmap</h4>
            </div>
            <div class="card-body">
                <h5>Preview</h5>
                <div
                    class="btn-group"
                    role="group"
                    aria-label="Preview modifier"
                >
                    {(["normal", ...modmapModifiers] as PreviewModifier[]).map(
                        (modifier) => (
                            <button
                                class={`btn btn-outline-secondary ${
                                    props.previewModifier === modifier
                                        ? "active"
                                        : ""
                                }`}
                                aria-pressed={
                                    props.previewModifier === modifier
                                }
                                onClick={() =>
                                    props.setPreviewModifier(modifier)
                                }
                            >
                                {modifierLabels[modifier]}
                            </button>
                        ),
                    )}
                </div>
                <div class="form-text">
                    The modmap changes what tapping keys will do when shift,
                    ctrl, or fn is pressed.
                </div>
                <div class="card mt-3">
                    <div class="card-header">
                        <ul class="nav nav-tabs card-header-tabs">
                            {modmapModifiers.map((modifier) => (
                                <li class="nav-item">
                                    <button
                                        class={`nav-link ${
                                            tab === modifier ? "active" : ""
                                        }`}
                                        aria-current={tab === modifier}
                                        onClick={() => setTab(modifier)}
                                    >
                                        {modifierLabels[modifier]}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div class="card-body">
                        <table class="table table-sm align-middle">
                            <thead>
                                <tr>
                                    <th>From</th>
                                    <th>To</th>
                                    <th class="w-1" />
                                </tr>
                            </thead>
                            <tbody>
                                {props.keyboard.modmap.every(
                                    (entry) => entry.modifier !== tab,
                                ) && (
                                    <tr>
                                        <td
                                            colspan={3}
                                            class="text-body-secondary"
                                        >
                                            No {modifierLabels[tab]} mappings.
                                        </td>
                                    </tr>
                                )}
                                {props.keyboard.modmap.map((entry, i) =>
                                    entry.modifier === tab ? (
                                        <tr>
                                            <td>
                                                <KeyInput
                                                    input={entry.from}
                                                    updateInput={(from) =>
                                                        updateEntry(i, { from })
                                                    }
                                                />
                                            </td>
                                            <td>
                                                <KeyInput
                                                    input={entry.to}
                                                    updateInput={(to) =>
                                                        updateEntry(i, { to })
                                                    }
                                                />
                                            </td>
                                            <td class="text-end">
                                                <button
                                                    class="btn btn-outline-danger"
                                                    title="Remove entry"
                                                    onClick={() =>
                                                        removeEntry(i)
                                                    }
                                                >
                                                    <i class="bi bi-trash" />
                                                </button>
                                            </td>
                                        </tr>
                                    ) : null,
                                )}
                            </tbody>
                        </table>
                        <button
                            class="btn btn-outline-success"
                            onClick={addEntry}
                        >
                            <i class="bi bi-plus-lg me-2" />
                            Add Entry
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
