import { createPortal } from "preact/compat";

/** Props for the Toast component */
export interface ToastProps {
    /** The message to display */
    message: string;
    /** Color variant of the toast; errors use the bootstrap danger style */
    variant?: "normal" | "error";
    /** Callback fired when the toast is dismissed */
    onClose: () => void;
}

/**
 * A bootstrap toast, portaled to the document root and fixed to the bottom
 * of the screen (above the modals).
 */
export function Toast(props: ToastProps) {
    return createPortal(
        <div class="toast-container position-fixed bottom-0 start-50 translate-middle-x p-3">
            <div
                class={`toast show ${
                    props.variant === "error" ? "text-bg-danger" : ""
                } align-items-center border-0`}
                role="alert"
                aria-live="assertive"
                aria-atomic="true"
            >
                <div class="d-flex">
                    <div class="toast-body">{props.message}</div>
                    <button
                        type="button"
                        class="btn-close btn-close-white me-2 m-auto"
                        aria-label="Close"
                        onClick={props.onClose}
                    />
                </div>
            </div>
        </div>,
        document.body,
    );
}
