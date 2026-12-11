import { useState } from "preact/hooks";
import * as xml2js from "xml2js";
import { KeyboardData, parseXmlKeyboard } from "../lib/data";
import { templateKeyboard, templates } from "../lib/keyboards";

/** Props for the NewCard component */
export interface NewCardProps {
    /** Function to set the keyboard */
    setKeyboard: (keyboard: KeyboardData) => void;
}

/** A card to create a new keyboard */
export function NewCard(props: NewCardProps) {
    const [importText, setImportText] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [selectedTemplate, setSelectedTemplate] = useState("");

    return (
        <div class="card mb-5">
            <div class="card-header">
                <h4 class="card-title mb-0">New keyboard</h4>
            </div>
            <div class="card-body">
                <div class="row">
                    <div class="col-md mb-3">
                        <label class="form-label" for="keyboard-template">
                            Start from a template
                        </label>
                        <select
                            class="form-select"
                            id="keyboard-template"
                            value={selectedTemplate}
                            onChange={(e) => {
                                const template = (e.target as HTMLSelectElement)
                                    .value;
                                setSelectedTemplate(template);
                            }}
                        >
                            {templates.map((template) => (
                                <option
                                    value={template.name}
                                    key={template.name}
                                >
                                    {template.name}
                                </option>
                            ))}
                        </select>
                        <div class="form-text">
                            Layout templates are from the{" "}
                            <a
                                href="https://github.com/Julow/Unexpected-Keyboard/tree/master/srcs/layouts"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                keyboard app
                            </a>{" "}
                            (CC0).
                        </div>
                        <div class="d-flex justify-content-end align-items-center">
                            <button
                                type="button"
                                class="btn btn-primary mt-2"
                                onClick={() => {
                                    const template = templates.find(
                                        (template) =>
                                            template.name === selectedTemplate,
                                    );
                                    if (template === undefined) return;
                                    props.setKeyboard(
                                        templateKeyboard(template),
                                    );
                                }}
                                disabled={selectedTemplate.length === 0}
                            >
                                Start with {selectedTemplate}
                            </button>
                        </div>
                    </div>
                    <div class="col-md-auto d-flex flex-column justify-content-center">
                        <span>or</span>
                    </div>
                    <div class="col-md mb-3">
                        <div class="d-flex justify-content-between align-items-center">
                            <label class="form-label" for="keyboard-import">
                                Import from XML
                            </label>
                            <a
                                href="https://github.com/Julow/Unexpected-Keyboard/tree/master/res/xml"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="mb-2"
                            >
                                Examples
                            </a>
                        </div>
                        <textarea
                            class={`form-control ${
                                error !== null ? "is-invalid" : ""
                            }`}
                            id="keyboard-import"
                            rows={3}
                            onChange={(e) => {
                                setImportText(
                                    (e.target as HTMLTextAreaElement).value,
                                );
                            }}
                        />
                        <div class="d-flex justify-content-end align-items-center">
                            <button
                                class="btn btn-primary mt-2"
                                onClick={async () => {
                                    try {
                                        const result =
                                            (await xml2js.parseStringPromise(
                                                importText,
                                            )) as unknown;

                                        console.log("Parsed XML: ", result);

                                        const parsed = parseXmlKeyboard(result);
                                        if (parsed.error !== undefined) {
                                            throw new Error(
                                                "Not an Unexpected Keyboard XML file: " +
                                                    parsed.error,
                                            );
                                        }
                                        const k = parsed.keyboard;

                                        console.log("Parsed Keyboard: ", k);
                                        props.setKeyboard(k);
                                        setError(null);
                                    } catch (e: unknown) {
                                        console.error(e);
                                        setError(
                                            "Error parsing XML: " +
                                                (e as Error).message,
                                        );
                                    }
                                }}
                                disabled={importText.length === 0}
                            >
                                Import
                            </button>
                        </div>
                        {error !== null && (
                            <div class="invalid-feedback">{error}</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
