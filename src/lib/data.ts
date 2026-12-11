import { z } from "zod";

//#region Data Structures

/** Data structure for a single key. */
export interface KeyData {
    /** Width of the key. Defaults to 1. */
    width: number;
    /** Horizontal offset of the key. Defaults to 0. */
    shift: number;
    /** The main insert sequence of the key. */
    key0: string;
    /** The top-left insert sequence of the key. */
    key1: string;
    /** The top-right insert sequence of the key. */
    key2: string;
    /** The bottom-left insert sequence of the key. */
    key3: string;
    /** The bottom-right insert sequence of the key. */
    key4: string;
    /** The left insert sequence of the key. */
    key5: string;
    /** The right insert sequence of the key. */
    key6: string;
    /** The top insert sequence of the key. */
    key7: string;
    /** The bottom insert sequence of the key. */
    key8: string;
    /**
     * The insert sequence of the anticlockwise circle gesture: swipe out of
     * the key and rotate anticlockwise around it. The keyboard app does not
     * allow the {@link "loc "} prefix on this one.
     */
    anticircle: string;
    /**
     * An extra label shown under the main label, intended as a legend for
     * 2A typing (e.g. `key0="2"` with `indication="ABC"`). Note that this
     * overlaps {@link key8} if both are set.
     */
    indication?: string;
    /**
     * The semantic role hint for the keyboard app. Unknown values are treated
     * as `normal` (the default), matching the app, so this is stored as
     * undefined. Not editable in the editor; only preserved through import,
     * edit and export.
     */
    role?: "normal" | "action" | "space_bar" | "suggestion";
}

/** Data structure for a single row. */
export interface RowData {
    /** Height of the row. Defaults to 1. */
    height: number;
    /** Amount of padding to add above the row. Defaults to 0. */
    shift: number;
    /**
     * If set, every key's width in the row is scaled proportionally so that
     * the row totals this many key units (mirroring the keyboard app, which
     * applies this once when parsing the layout). Key padding ({@link shift})
     * is not scaled, so the resulting row totals exactly this width only when
     * no key has a shift.
     */
    scale?: number;
    /** Keys in the row. */
    keys: KeyData[];
}

/** The modifiers that a modmap entry can apply to. */
export type ModmapModifier = "shift" | "ctrl" | "fn";

/** All modifiers, in display order. */
export const modmapModifiers: ModmapModifier[] = ["shift", "ctrl", "fn"];

/**
 * A single modmap mapping: while the given modifier is active, pressing a
 * key whose main output is {@link ModmapEntry.from} produces
 * {@link ModmapEntry.to} instead. Like the keyboard app, <ctrl /> mappings
 * are special: the mapping fires first and the Ctrl modifier is then applied
 * to the result.
 */
export interface ModmapEntry {
    /** The modifier the mapping applies to. */
    modifier: ModmapModifier;
    /** The key value the mapping triggers on. */
    from: string;
    /** The key value it is replaced with. */
    to: string;
}

/** Data structure for a keyboard. */
export interface KeyboardData {
    /** The name of the keyboard. */
    name: string;
    /** The writing script of the keyboard. */
    script: string;
    /**
     * The script used for the numpad's digits, when the script uses a
     * different, non-ASCII set of numerals (e.g. Devanagari or Arabic).
     * When unset, the keyboard app uses the main {@link script}.
     */
    numpadScript?: string;
    /** Rows in the keyboard. */
    rows: RowData[];
    /** If the default bottom row should be added. */
    bottomRow: boolean;
    /** If the layout includes its own number row, so the app's "Show number
     * row" setting shouldn't add another one. Defaults to false. */
    embeddedNumberRow: boolean;
    /** If the app should add language-dependent extra keys. Defaults to
     * true. */
    localeExtraKeys: boolean;
    /** A width that overrides each row's width. */
    width?: number;
    /** Modmap mappings applied by the keyboard app while a modifier is
     * active, overriding the modifiers' usual behavior. */
    modmap: ModmapEntry[];
}
//#endregion

//#region Constructors
/** Create a default {@link KeyData}. */
export function newKey(): KeyData {
    return {
        shift: 0,
        width: 1,
        key0: "",
        key1: "",
        key2: "",
        key3: "",
        key4: "",
        key5: "",
        key6: "",
        key7: "",
        key8: "",
        anticircle: "",
    };
}

/** Create a default {@link RowData}. */
export function newRow(): RowData {
    return {
        height: 1,
        shift: 0,
        keys: [],
    };
}

/** Create a default {@link KeyboardData}. */
export function newKeyboard(): KeyboardData {
    return {
        name: "Custom Layout",
        script: "",
        rows: [],
        bottomRow: true,
        embeddedNumberRow: false,
        localeExtraKeys: true,
        modmap: [],
    };
}
//#endregion

//#region Utility Functions
/**
 * The multiplier that {@link RowData.scale} applies to each key width in the
 * row, or 1 when the row has no scale. Mirrors the keyboard app's
 * `Row.updateWidth`.
 */
export function getRowScale(row: RowData): number {
    if (row.scale === undefined || !(row.scale > 0)) return 1;
    const total = row.keys.reduce((sum, key) => sum + key.width + key.shift, 0);
    if (total <= 0) return 1;
    return row.scale / total;
}

/** Returns the effective width of a row in key units, accounting for scale. */
export function getRowWidth(row: RowData): number {
    const scale = getRowScale(row);
    return row.keys.reduce(
        (sum, key) => sum + key.width * scale + key.shift,
        0,
    );
}

/** A modifier to simulate in the layout preview. */
export type PreviewModifier = "normal" | ModmapModifier;

/**
 * The legend to display for a key's main value in the layout preview while
 * simulating {@link modifier}. Like the keyboard app, a modmap entry takes
 * priority over the modifier's usual behavior; otherwise Shift capitalizes
 * single-character values (a rough approximation of the built-in shift
 * table, which additionally remaps special keys).
 */
export function getPreviewLegend(
    key: KeyData,
    modmap: ModmapEntry[] | undefined,
    modifier: PreviewModifier,
): string {
    if (modifier === "normal" || key.key0 === "") return key.key0;
    const entry = modmap?.find(
        (e) => e.modifier === modifier && e.from === key.key0,
    );
    if (entry !== undefined) return entry.to;
    if (modifier === "shift" && key.key0.length === 1)
        return key.key0.toLocaleUpperCase();
    return key.key0;
}

/** Returns the width for a keyboard. */
export function getKeyboardWidth(data: KeyboardData): number {
    // If a width is specified, use that.
    if (data.width !== undefined) return data.width;
    // Otherwise, find the widest row.
    return Math.max(...data.rows.map(getRowWidth));
}
//#endregion

//#region Clipboard

/** Schema for validating a copied {@link KeyData} object. */
const keyDataSchema = z.object({
    width: z.number().default(1),
    shift: z.number().default(0),
    key0: z.string().default(""),
    key1: z.string().default(""),
    key2: z.string().default(""),
    key3: z.string().default(""),
    key4: z.string().default(""),
    key5: z.string().default(""),
    key6: z.string().default(""),
    key7: z.string().default(""),
    key8: z.string().default(""),
    anticircle: z.string().default(""),
    indication: z.string().optional(),
    role: z
        .enum(["normal", "action", "space_bar", "suggestion"])
        .optional()
        .catch(undefined),
});

/** Schema for validating a copied {@link RowData} object. */
const rowDataSchema = z.object({
    height: z.number().default(1),
    shift: z.number().default(0),
    scale: z.number().positive().optional(),
    keys: z.array(keyDataSchema).default([]),
});

/** Parse clipboard text as copied key data, or `undefined` if invalid. */
export function parseKeyClipboard(text: string): KeyData | undefined {
    try {
        const result = keyDataSchema.safeParse(JSON.parse(text));
        return result.success ? result.data : undefined;
    } catch {
        return undefined;
    }
}

/** Parse clipboard text as copied row data, or `undefined` if invalid. */
export function parseRowClipboard(text: string): RowData | undefined {
    try {
        const result = rowDataSchema.safeParse(JSON.parse(text));
        return result.success ? result.data : undefined;
    } catch {
        return undefined;
    }
}

//#endregion

//#region Serialization

/* xml2js parses xml out to objects where attributes are stored in the `$` key,
   and child elements are stored in the child element's name. */

/** Boolean XML attribute, accepting a real boolean or the strings
   "true"/"false" (unlike z.coerce.boolean(), "false" stays false). */
const xmlBoolean = () =>
    z
        .union([z.boolean(), z.enum(["true", "false"])])
        .transform((v) => v === true || v === "true");

/* xml2js parses an element without attributes and children (e.g. `<key/>`)
   as the empty string rather than an object, and an element with children
   but no attributes as an object without `$`. Preprocess to the attribute-
   holder shape so both the schema and {@link fromXmlKeyboard} can rely on
   it, accepting e.g. an empty `<key/>` whose key0 defaults like a freshly
   created key's ({@link newKey}). */
const xmlElement = <T extends z.ZodTypeAny>(schema: T) =>
    z.preprocess(
        (value) =>
            typeof value === "object" && value !== null
                ? { $: {}, ...(value as object) }
                : { $: {} },
        schema,
    );

const xmlSchema = z.object({
    keyboard: z.object({
        $: z
            .object({
                name: z.string().optional(),
                script: z.string().optional(),
                bottom_row: xmlBoolean().optional(),
                /** Deprecated alias for `bottom_row`. */
                bottomRow: xmlBoolean().optional(),
                embedded_number_row: xmlBoolean().optional(),
                locale_extra_keys: xmlBoolean().optional(),
                numpad_script: z.string().optional(),
                width: z.coerce.number().positive().optional(),
            })
            .transform((o) => ({
                name: o.name,
                script: o.script,
                numpad_script: o.numpad_script,
                width: o.width,
                bottom_row: o.bottom_row ?? o.bottomRow,
                embedded_number_row: o.embedded_number_row,
                locale_extra_keys: o.locale_extra_keys,
            }))
            .optional(),
        modmap: z
            .array(
                z.object({
                    shift: z
                        .array(
                            z.object({
                                $: z.object({
                                    a: z.string(),
                                    b: z.string(),
                                }),
                            }),
                        )
                        .optional(),
                    ctrl: z
                        .array(
                            z.object({
                                $: z.object({
                                    a: z.string(),
                                    b: z.string(),
                                }),
                            }),
                        )
                        .optional(),
                    fn: z
                        .array(
                            z.object({
                                $: z.object({
                                    a: z.string(),
                                    b: z.string(),
                                }),
                            }),
                        )
                        .optional(),
                }),
            )
            .optional(),
        row: z
            .array(
                xmlElement(
                    z.object({
                        $: z
                            .object({
                                height: z.coerce.number().positive().optional(),
                                /* The app reads shift as a plain float;
                                   negative offsets are legal. */
                                shift: z.coerce.number().optional(),
                                scale: z.coerce.number().positive().optional(),
                            })
                            .optional(),
                        key: z
                            .array(
                                xmlElement(
                                    z.object({
                                        $: z.object({
                                            /* Zero is accepted, mirroring the
                                               app: it collapses the key's
                                               content box, leaving a narrow
                                               padded sliver (handy as a
                                               spacer with a large shift). */
                                            width: z.coerce
                                                .number()
                                                .nonnegative()
                                                .optional(),
                                            /* Negative offsets are legal. */
                                            shift: z.coerce.number().optional(),
                                            key0: z.string().optional(),
                                            key1: z.string().optional(),
                                            key2: z.string().optional(),
                                            key3: z.string().optional(),
                                            key4: z.string().optional(),
                                            key5: z.string().optional(),
                                            key6: z.string().optional(),
                                            key7: z.string().optional(),
                                            key8: z.string().optional(),
                                            /** Compass synonyms for key0-key8; both forms are
                                             * accepted by the keyboard, but never both for the
                                             * same direction. */
                                            c: z.string().optional(),
                                            nw: z.string().optional(),
                                            ne: z.string().optional(),
                                            sw: z.string().optional(),
                                            se: z.string().optional(),
                                            w: z.string().optional(),
                                            e: z.string().optional(),
                                            n: z.string().optional(),
                                            s: z.string().optional(),
                                            anticircle: z.string().optional(),
                                            indication: z.string().optional(),
                                            role: z
                                                .enum([
                                                    "normal",
                                                    "action",
                                                    "space_bar",
                                                    "suggestion",
                                                ])
                                                .optional()
                                                .catch(undefined),
                                            /* Legacy: the keyboard app ignores this
                               attribute; it is accepted on import (and
                               stripped by zod) and dropped on export. */
                                            slider: z.coerce
                                                .boolean()
                                                .optional(),
                                        }),
                                    }),
                                ),
                            )
                            .optional(),
                    }),
                ),
            )
            .optional(),
    }),
});
export type XmlKeyboard = z.infer<typeof xmlSchema>;

// A set of characters that need to be escaped in android XML files.
const androidEscapeChars = /^[@#\\?]$/;

/** Convert a {@link KeyboardData} to a {@link XmlKeyboard}. */
export function toXmlKeyboard(data: KeyboardData): XmlKeyboard {
    function str(value: unknown): string {
        const v = String(value);
        if (androidEscapeChars.test(v)) {
            return "\\" + v;
        }
        return v;
    }

    /* The modmap element, omitting modifiers without entries (the xml
       builder would emit invalid empty elements for undefined values). */
    const modmapBlock: Partial<
        Record<ModmapModifier, { $: { a: string; b: string } }[]>
    > = {};
    for (const modifier of modmapModifiers) {
        const entries = data.modmap.filter((e) => e.modifier === modifier);
        if (entries.length > 0)
            modmapBlock[modifier] = entries.map((e) => ({
                $: { a: str(e.from), b: str(e.to) },
            }));
    }

    const keyboard: XmlKeyboard["keyboard"] = {
        $: {
            bottom_row: data.bottomRow ? undefined : false,
            embedded_number_row: data.embeddedNumberRow ? true : undefined,
            locale_extra_keys: data.localeExtraKeys ? undefined : false,
            width: data.width,
            name: str(data.name),
            script: data.script !== "" ? str(data.script) : undefined,
            numpad_script:
                data.numpadScript !== undefined
                    ? str(data.numpadScript)
                    : undefined,
        },
        modmap: data.modmap.length > 0 ? [modmapBlock] : undefined,
        row: data.rows.map((row) => ({
            $: {
                height: row.height !== 1 ? row.height : undefined,
                shift: row.shift !== 0 ? row.shift : undefined,
                scale: row.scale,
            },
            key: row.keys.map((key) => ({
                $: {
                    width: key.width !== 1 ? key.width : undefined,
                    shift: key.shift !== 0 ? key.shift : undefined,

                    key0: key.key0 !== "" ? str(key.key0) : undefined,
                    key1: key.key1 !== "" ? str(key.key1) : undefined,
                    key2: key.key2 !== "" ? str(key.key2) : undefined,
                    key3: key.key3 !== "" ? str(key.key3) : undefined,
                    key4: key.key4 !== "" ? str(key.key4) : undefined,
                    key5: key.key5 !== "" ? str(key.key5) : undefined,
                    key6: key.key6 !== "" ? str(key.key6) : undefined,
                    key7: key.key7 !== "" ? str(key.key7) : undefined,
                    key8: key.key8 !== "" ? str(key.key8) : undefined,
                    anticircle:
                        key.anticircle !== "" && key.anticircle
                            ? str(key.anticircle)
                            : undefined,
                    indication: key.indication
                        ? str(key.indication)
                        : undefined,
                    role: key.role,
                },
            })),
        })),
    };
    /* The xml builder emits a key with an undefined value as an empty
       element, so remove the key when there is no modmap to avoid a stray
       <modmap/> in every export. */
    if (keyboard.modmap === undefined) delete keyboard.modmap;
    return { keyboard };
}

/** Convert a {@link XmlKeyboard} to a {@link KeyboardData}. */
export function fromXmlKeyboard(xml: XmlKeyboard): KeyboardData {
    function str(value: string | undefined, defaultValue = ""): string {
        if (value === undefined) return defaultValue;
        if (
            value.length === 2 &&
            value[0] === "\\" &&
            androidEscapeChars.test(value[1]!)
        ) {
            return value[1]!;
        }
        return value;
    }
    function num(value: string | undefined): number | undefined {
        if (value === undefined) return undefined;
        const v = parseFloat(value);
        if (isNaN(v)) return undefined;
        return v;
    }
    // Raw xml2js attributes are strings, so a plain truthiness check would
    // turn "false" into true.
    function bool(value: boolean | string | undefined): boolean | undefined {
        if (value === undefined) return undefined;
        return value === true || value === "true";
    }

    return {
        name: str(xml.keyboard?.$?.name, "Custom Layout"),
        script: str(xml.keyboard?.$?.script),
        // The app rejects an empty numpad_script; treat it as unset.
        numpadScript:
            xml.keyboard.$?.numpad_script !== undefined &&
            xml.keyboard.$?.numpad_script !== ""
                ? xml.keyboard.$?.numpad_script
                : undefined,
        rows: (xml.keyboard.row ?? []).map((row) => ({
            height: row.$?.height ?? 1,
            shift: row.$?.shift ?? 0,
            scale: row.$?.scale,
            keys: (row.key ?? []).map((key) => ({
                width: key.$.width ?? 1,
                shift: key.$.shift ?? 0,
                /* A key without key0 (e.g. an empty <key/>) gets "", the
                   same value a key created in the editor starts with. */
                key0: str(key.$.key0 ?? key.$.c),
                key1: str(key.$.key1 ?? key.$.nw),
                key2: str(key.$.key2 ?? key.$.ne),
                key3: str(key.$.key3 ?? key.$.sw),
                key4: str(key.$.key4 ?? key.$.se),
                key5: str(key.$.key5 ?? key.$.w),
                key6: str(key.$.key6 ?? key.$.e),
                key7: str(key.$.key7 ?? key.$.n),
                key8: str(key.$.key8 ?? key.$.s),
                anticircle: str(key.$.anticircle),
                indication:
                    key.$.indication !== undefined
                        ? str(key.$.indication)
                        : undefined,
                // Unknown roles are treated as the default by the keyboard
                // app (see Role.parse), so they are not stored.
                role:
                    key.$.role === "normal" ||
                    key.$.role === "action" ||
                    key.$.role === "space_bar" ||
                    key.$.role === "suggestion"
                        ? key.$.role
                        : undefined,
            })),
        })),
        bottomRow: bool(xml.keyboard.$?.bottom_row) ?? true,
        embeddedNumberRow: bool(xml.keyboard.$?.embedded_number_row) ?? false,
        localeExtraKeys: bool(xml.keyboard.$?.locale_extra_keys) ?? true,
        width: xml.keyboard.$?.width,
        modmap: (xml.keyboard.modmap ?? []).flatMap((block) =>
            modmapModifiers.flatMap((modifier) =>
                (block[modifier] ?? []).map((mapping) => ({
                    modifier,
                    from: mapping.$.a,
                    to: mapping.$.b,
                })),
            ),
        ),
    };
}

/**
 * Validate unparsed XML (e.g. the output of xml2js) and convert it to
 * {@link KeyboardData}, or return an error message. Unlike passing the raw
 * xml2js output to {@link fromXmlKeyboard} directly, this uses the validated
 * (preprocessed) object, so empty elements like `<key/>` are normalized.
 */
export function parseXmlKeyboard(
    xml: unknown,
):
    | { keyboard: KeyboardData; error?: undefined }
    | { keyboard?: undefined; error: string } {
    const result = xmlSchema.safeParse(xml);
    if (!result.success) return { error: result.error.message };
    return { keyboard: fromXmlKeyboard(result.data) };
}

/** Returns `undefined` if an object is an {@link XmlKeyboard}, otherwise an error message. */
export function isXmlKeyboard(xml: unknown): string | undefined {
    const result = xmlSchema.safeParse(xml);
    if (!result.success) {
        return result.error.message;
    }
    return undefined;
}

//#endregion
