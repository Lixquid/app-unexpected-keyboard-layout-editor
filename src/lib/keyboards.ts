import * as xml2js from "xml2js";
import { KeyboardData, newKeyboard, parseXmlKeyboard } from "./data";

/* Layout templates are bundled verbatim from the keyboard app's
   srcs/layouts directory (CC0 1.0, see src/layouts/LICENSE) and parsed in
   the app when selected, exercising the same import path as user XML. */
import arabPcXml from "../layouts/arab_pc.xml?raw";
import cyrlJcukenRuXml from "../layouts/cyrl_jcuken_ru.xml?raw";
import devaInscriptXml from "../layouts/deva_inscript.xml?raw";
import grekQwertyXml from "../layouts/grek_qwerty.xml?raw";
import hebr1IlXml from "../layouts/hebr_1_il.xml?raw";
import latnAzertyFrXml from "../layouts/latn_azerty_fr.xml?raw";
import latnColemakXml from "../layouts/latn_colemak.xml?raw";
import latnDvorakXml from "../layouts/latn_dvorak.xml?raw";
import latnQwertyTrXml from "../layouts/latn_qwerty_tr.xml?raw";
import latnQwertyUsXml from "../layouts/latn_qwerty_us.xml?raw";
import latnQwertzDeXml from "../layouts/latn_qwertz_de.xml?raw";

/** A starting point offered by the "New keyboard" card. */
export interface KeyboardTemplate {
    /** Display name. */
    name: string;
    /** Embedded layout XML; when absent the template is an empty keyboard. */
    xml?: string;
}

/** The templates offered in the "New keyboard" card. */
export const templates: KeyboardTemplate[] = [
    { name: "Blank" },
    { name: "QWERTY (US)", xml: latnQwertyUsXml },
    { name: "QWERTZ (German)", xml: latnQwertzDeXml },
    { name: "AZERTY (French)", xml: latnAzertyFrXml },
    { name: "Dvorak", xml: latnDvorakXml },
    { name: "Colemak", xml: latnColemakXml },
    { name: "Cyrillic (Russian)", xml: cyrlJcukenRuXml },
    { name: "Arabic (PC)", xml: arabPcXml },
    { name: "Hebrew (Israel)", xml: hebr1IlXml },
    { name: "Greek", xml: grekQwertyXml },
    { name: "Devanagari (InScript)", xml: devaInscriptXml },
    { name: "Turkish Q", xml: latnQwertyTrXml },
];

/** The keyboard the editor starts with. */
export const defaultTemplate: KeyboardTemplate =
    templates.find((template) => template.name === "QWERTY (US)") ??
    templates[0]!;

/** Parse XML text synchronously (xml2js's callback API with async off). */
function parseXmlText(xml: string): unknown {
    let result: unknown;
    xml2js.parseString(xml, { async: false }, (_err, parsed) => {
        result = parsed;
    });
    return result;
}

/**
 * Build the {@link KeyboardData} for a template, parsing its embedded XML
 * with the same machinery used for user imports. A template that fails to
 * parse yields an empty keyboard (embedded XML is expected to be valid).
 */
export function templateKeyboard(template: KeyboardTemplate): KeyboardData {
    if (template.xml === undefined) return newKeyboard();
    const parsed = parseXmlKeyboard(parseXmlText(template.xml));
    return parsed.keyboard ?? newKeyboard();
}
