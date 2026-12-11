import { ComponentChildren } from "preact";
import { useEffect } from "preact/hooks";
import { createPortal } from "preact/compat";

/** Props for the Modal component */
export interface ModalProps {
    /** The title shown in the modal header */
    title: string;
    /** Optional extra controls shown in the header, between the title and the close button */
    headerExtra?: ComponentChildren;
    /** The modal body contents */
    children: ComponentChildren;
    /** The modal footer contents */
    footer?: ComponentChildren;
    /** Callback fired when the dialog requests to be closed */
    onClose: () => void;
}

/**
 * A bootstrap modal dialog.
 *
 * The dialog and its backdrop are rendered into a portal attached to the
 * document root, so the backdrop escapes the component hierarchy and stacks
 * correctly behind the dialog instead of being constrained by intermediate
 * elements such as rows and columns.
 */
export function Modal(props: ModalProps) {
    useEffect(() => {
        // Allow dismissing the dialog with the escape key.
        const listener = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                props.onClose();
            }
        };
        document.addEventListener("keydown", listener);
        return () => document.removeEventListener("keydown", listener);
    }, []);

    return createPortal(
        <>
            <div class="modal d-block" role="dialog" aria-modal="true">
                <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3 class="modal-title h4">{props.title}</h3>
                            {props.headerExtra}
                            <button
                                type="button"
                                class="btn-close ms-auto"
                                aria-label="Close"
                                onClick={props.onClose}
                            />
                        </div>
                        <div class="modal-body">{props.children}</div>
                        {props.footer !== undefined && (
                            <div class="modal-footer">{props.footer}</div>
                        )}
                    </div>
                </div>
            </div>
            <div class="modal-backdrop show" />
        </>,
        document.body,
    );
}
