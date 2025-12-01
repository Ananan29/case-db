import React from "react";

export default function Modal({
    title,
    children,
    onClose,
    onBack,
    footer,
    hideCloseIcon, // NEW
}) {
    return (
        <div className="modal-backdrop">
            <div className="modal-panel">
                <div className="modal-header">
                    <div className="modal-header-left">
                        {onBack && (
                            <button className="btn btn-small btn-outline" onClick={onBack}>
                                ← Back
                            </button>
                        )}
                        <div className="modal-title">{title}</div>
                    </div>

                    {/* ❌ HIDDEN IF hideCloseIcon === true */}
                    {!hideCloseIcon && (
                        <button className="btn btn-small btn-outline" onClick={onClose}>
                            ✕
                        </button>
                    )}
                </div>

                <div className="modal-body">{children}</div>

                {footer && (
                    <div
                        style={{
                            padding: "0.6rem 1rem",
                            borderTop: "1px solid #e5e7eb",
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: "0.5rem",
                        }}
                    >
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
