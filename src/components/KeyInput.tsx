import { useEffect, useRef, useState } from "preact/hooks";

/** Props for the KeyInput component */
export interface KeyInputProps {
    /** The input value */
    input: string;
    /** Callback to update the input value */
    updateInput: (input: string) => void;
}

const specialKeys = [
    // modifiers: [
    "shift",
    "ctrl",
    "alt",
    "superscript",
    "subscript",
    "ordinal",
    "arrows",
    "box",
    "fn",
    "compose",
    "meta",
    // ],
    // diacritics: [
    "accent_aigu",
    "accent_caron",
    "accent_cedille",
    "accent_circonflexe",
    "accent_grave",
    "accent_macron",
    "accent_ring",
    "accent_tilde",
    "accent_trema",
    "accent_ogonek",
    "accent_dot_above",
    "accent_double_aigu",
    "accent_slash",
    "accent_arrow_right",
    "accent_breve",
    "accent_bar",
    "accent_dot_below",
    "accent_horn",
    "accent_hook_above",
    "accent_double_grave",
    "accent_small_caps",
    // ],
    // modes: [
    "config",
    "switch_text",
    "switch_numeric",
    "switch_emoji",
    "switch_back_emoji",
    "switch_forward",
    "switch_backward",
    "switch_greekmath",
    "switch_clipboard",
    "change_method",
    "change_method_prev",
    "voice_typing",
    "voice_typing_chooser",
    "hide_self",
    "change_dictionary",
    // ],
    // common: [
    "action",
    "capslock",
    "esc",
    "enter",
    "up",
    "right",
    "down",
    "left",
    "page_up",
    "page_down",
    "home",
    "end",
    "backspace",
    "delete",
    "insert",
    "scroll_lock",
    "tab",
    "\\t",
    "space",
    "nbsp",
    "nnbsp",
    "zwj",
    "zwnj",
    // ],
    // editing: [
    "cursor_left",
    "cursor_right",
    "cursor_up",
    "cursor_down",
    "delete_word",
    "forward_delete_word",
    // ],
    // function_keys: [
    "f1",
    "f2",
    "f3",
    "f4",
    "f5",
    "f6",
    "f7",
    "f8",
    "f9",
    "f10",
    "f11",
    "f12",
    "f11_placeholder",
    "f12_placeholder",
    // ],
    // bidi: [
    "lrm",
    "rlm",
    "b(",
    "b)",
    "b[",
    "b]",
    "b{",
    "b}",
    "blt",
    "bgt",
    // ],
    // arabic: [
    "combining_fatha",
    "combining_dammah",
    "combining_kasra",
    "combining_sukun",
    "combining_shaddah",
    "combining_hamza_above",
    "combining_hamza_below",
    // ],
    // hebrew: [
    "qamats",
    "patah",
    "sheva",
    "dagesh",
    "hiriq",
    "segol",
    "tsere",
    "holam",
    "qubuts",
    "hataf_patah",
    "hataf_qamats",
    "hataf_segol",
    "shindot",
    "shindot_placeholder",
    "sindot",
    "sindot_placeholder",
    "geresh",
    "gershayim",
    "maqaf",
    "rafe",
    "ole",
    "ole_placeholder",
    "meteg",
    "meteg_placeholder",
    // ],
    // suggestions: [
    "complete_first",
    "complete_second",
    "complete_third",
    "complete_emoji",
    // ],
    // actions: [
    "copy",
    "paste",
    "cut",
    "selectAll",
    "shareText",
    "pasteAsPlainText",
    "undo",
    "redo",
    "replaceText",
    "textAssist",
    "autofill",
    "removed",
    // ],
];

/** Normalizes an input value for matching against special key names. */
function normalizeForMatch(value: string): string {
    let input = value.trim().toLocaleLowerCase();
    // Strip "loc " from the beginning of the input
    if (input.startsWith("loc ")) {
        input = input.slice(4);
    }
    return input;
}

/** An input for modifying a central or corner key */
export function KeyInput(props: KeyInputProps) {
    const [autoComplete, setAutoComplete] = useState<string[]>([]);
    const [showAutoComplete, setShowAutoComplete] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Add a click listener to the document to hide the autocomplete
        // suggestions when the user clicks outside of this component.
        const listener = (e: MouseEvent) => {
            if (containerRef.current?.contains(e.target as Node)) return;
            setShowAutoComplete(false);
        };
        document.addEventListener("click", listener);
        return () => document.removeEventListener("click", listener);
    }, []);

    /** Updates the suggestion list from the given raw input value. */
    function updateSuggestions(value: string) {
        const input = normalizeForMatch(value);
        if (input.length === 0) {
            setAutoComplete([]);
            return;
        }
        const matches = specialKeys.filter((key) => key.startsWith(input));
        // If the input is already an exact special key name, there is nothing
        // left to autocomplete.
        if (matches.length === 1 && matches[0] === input) {
            setAutoComplete([]);
        } else {
            setAutoComplete(matches);
        }
    }

    return (
        <div class="position-relative" ref={containerRef}>
            <input
                class="form-control"
                type="text"
                value={props.input ?? ""}
                onInput={(e) => {
                    const value = (e.target as HTMLInputElement).value;
                    updateSuggestions(value);
                    setShowAutoComplete(true);
                    props.updateInput(value);
                }}
                onFocus={(e) => {
                    // Regenerate suggestions from the current value, so the
                    // list is not stale after re-focusing the input.
                    updateSuggestions(e.currentTarget.value);
                    setShowAutoComplete(true);
                }}
            />
            {autoComplete.length > 0 && showAutoComplete && (
                <div class="position-absolute w-100 bottom-100 list-group autocomplete-dropdown">
                    {autoComplete.map((key, i) => (
                        <button
                            class="list-group-item list-group-item-action"
                            onClick={() => {
                                props.updateInput(
                                    (props.input.startsWith("loc ")
                                        ? "loc "
                                        : "") + key,
                                );
                                setShowAutoComplete(false);
                            }}
                            key={i}
                        >
                            {key}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
