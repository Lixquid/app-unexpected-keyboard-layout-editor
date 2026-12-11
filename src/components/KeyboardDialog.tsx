import { useState } from "preact/hooks";
import { KeyboardData } from "../lib/data";
import { capitalize } from "../lib/util";
import { Modal } from "./Modal";

/** Props for the KeyboardDialog component */
export interface KeyboardDialogProps {
    /** The keyboard data */
    keyboard: KeyboardData;
    /** Callback to update the keyboard data */
    setKeyboard: (keyboard: KeyboardData) => void;
    /** Callback to close the dialog */
    onClose: () => void;
}

const scripts = [
    "arabic",
    "armenian",
    "bengali",
    "cyrillic",
    "devanagari",
    "gujarati",
    "hangul",
    "hebrew",
    "latin",
    "persian",
    "shavian",
    "urdu",
];

/** A dialog for editing the keyboard metadata */
export function KeyboardDialog(props: KeyboardDialogProps) {
    const [name, setName] = useState(props.keyboard.name);
    const [script, setScript] = useState(props.keyboard.script);
    const [numpadScript, setNumpadScript] = useState(
        props.keyboard.numpadScript,
    );
    const [hasBottomRow, setHasBottomRow] = useState(props.keyboard.bottomRow);
    const [embeddedNumberRow, setEmbeddedNumberRow] = useState(
        props.keyboard.embeddedNumberRow,
    );
    const [localeExtraKeys, setLocaleExtraKeys] = useState(
        props.keyboard.localeExtraKeys,
    );
    const [width, setWidth] = useState(props.keyboard.width);

    return (
        <Modal
            title="Edit Keyboard"
            onClose={props.onClose}
            footer={
                <>
                    <button
                        type="button"
                        class="btn btn-primary me-2"
                        onClick={() => {
                            props.setKeyboard({
                                ...props.keyboard,
                                name,
                                script,
                                numpadScript,
                                bottomRow: hasBottomRow,
                                embeddedNumberRow,
                                localeExtraKeys,
                                width,
                            });
                            props.onClose();
                        }}
                    >
                        Save
                    </button>
                    <button
                        type="button"
                        class="btn btn-secondary"
                        onClick={props.onClose}
                    >
                        Cancel
                    </button>
                </>
            }
        >
            <div class="mb-3">
                {/* Name */}
                <label class="form-label" for="name-input">
                    Name
                </label>
                <input
                    id="name-input"
                    class="form-control"
                    type="text"
                    value={name}
                    onInput={(e) =>
                        setName((e.target as HTMLInputElement).value)
                    }
                />
            </div>
            <div class="mb-3">
                {/* Writing Script */}
                <label class="form-label" for="script-input">
                    Writing Script
                </label>
                <div class="input-group">
                    <input
                        id="script-input"
                        class="form-control"
                        type="text"
                        value={script}
                        onInput={(e) =>
                            setScript((e.target as HTMLInputElement).value)
                        }
                    />
                    <button
                        class="btn btn-outline-secondary dropdown-toggle"
                        type="button"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    />
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li>
                            <button
                                type="button"
                                class="dropdown-item"
                                onClick={() => setScript("")}
                            >
                                None (Agnostic)
                            </button>
                        </li>
                        {scripts.map((script) => (
                            <li>
                                <button
                                    type="button"
                                    class="dropdown-item"
                                    onClick={() => setScript(script)}
                                >
                                    {capitalize(script)}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div class="mb-3">
                {/* Numpad Script */}
                <label class="form-label" for="numpad-script-input">
                    Numpad Script
                </label>
                <div class="input-group">
                    <input
                        id="numpad-script-input"
                        class="form-control"
                        type="text"
                        placeholder="Default (same as writing script)"
                        value={numpadScript ?? ""}
                        onInput={(e) => {
                            const value = (e.target as HTMLInputElement).value;
                            setNumpadScript(value === "" ? undefined : value);
                        }}
                    />
                    <button
                        class="btn btn-outline-secondary dropdown-toggle"
                        type="button"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    />
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li>
                            <button
                                type="button"
                                class="dropdown-item"
                                onClick={() => setNumpadScript(undefined)}
                            >
                                Default (same as writing script)
                            </button>
                        </li>
                        {scripts.map((script) => (
                            <li>
                                <button
                                    type="button"
                                    class="dropdown-item"
                                    onClick={() => setNumpadScript(script)}
                                >
                                    {capitalize(script)}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                <div class="form-text">
                    The script used for the numpad&apos;s digits, for scripts
                    that use a different set of numerals, such as Devanagari or
                    Arabic. Defaults to the writing script.
                </div>
            </div>
            <div class="mb-3">
                {/* Bottom Row Setting */}
                <div class="form-check form-switch">
                    <input
                        id="bottom-row-input"
                        class="form-check-input"
                        type="checkbox"
                        checked={hasBottomRow}
                        onChange={(e) =>
                            setHasBottomRow(
                                (e.target as HTMLInputElement).checked,
                            )
                        }
                    />
                    <label class="form-check-label" for="bottom-row-input">
                        Include default bottom row
                    </label>
                    <div class="form-text">
                        The default bottom row is the row of keys that include
                        the Ctrl, Fn, Space, and Enter keys. If you want to
                        include your own bottom row in the layout, disable this
                        setting.
                    </div>
                </div>
            </div>
            <div class="mb-3">
                {/* Embedded Number Row Setting */}
                <div class="form-check form-switch">
                    <input
                        id="embedded-number-row-input"
                        class="form-check-input"
                        type="checkbox"
                        checked={embeddedNumberRow}
                        onChange={(e) =>
                            setEmbeddedNumberRow(
                                (e.target as HTMLInputElement).checked,
                            )
                        }
                    />
                    <label
                        class="form-check-label"
                        for="embedded-number-row-input"
                    >
                        Embedded number row
                    </label>
                    <div class="form-text">
                        Enable this if the layout includes its own number row,
                        so the app's "Show number row" setting won't add another
                        one on top.
                    </div>
                </div>
            </div>
            <div class="mb-3">
                {/* Locale Extra Keys Setting */}
                <div class="form-check form-switch">
                    <input
                        id="locale-extra-keys-input"
                        class="form-check-input"
                        type="checkbox"
                        checked={localeExtraKeys}
                        onChange={(e) =>
                            setLocaleExtraKeys(
                                (e.target as HTMLInputElement).checked,
                            )
                        }
                    />
                    <label
                        class="form-check-label"
                        for="locale-extra-keys-input"
                    >
                        Locale extra keys
                    </label>
                    <div class="form-text">
                        Automatically add extra keys needed by the current
                        language. Disable to use only the keys defined in this
                        layout.
                    </div>
                </div>
            </div>
            <div class="mb-3">
                {/* Keyboard Width Setting */}
                <div class="form-check form-switch">
                    <input
                        id="keyboard-widthEnabled-input"
                        class="form-check-input"
                        type="checkbox"
                        checked={width !== undefined}
                        onChange={(e) =>
                            setWidth(
                                (e.target as HTMLInputElement).checked
                                    ? 10
                                    : undefined,
                            )
                        }
                    />
                    <label
                        class="form-check-label"
                        for="keyboard-widthEnabled-input"
                    >
                        Override keyboard width
                    </label>
                    <div class="form-text">
                        If enabled, the keyboard width will be set to the value
                        below. If disabled, the keyboard width will be
                        calculated based on the width of the widest row.
                        <div class="input-group">
                            <input
                                id="keyboard-width-input"
                                class="form-control"
                                type="number"
                                min="10"
                                step="1"
                                value={width}
                                onInput={(e) =>
                                    setWidth(
                                        parseInt(
                                            (e.target as HTMLInputElement)
                                                .value,
                                        ),
                                    )
                                }
                                disabled={width === undefined}
                            />
                            <span class="input-group-text">keys</span>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
