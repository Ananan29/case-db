import React, { useState, useRef, useEffect } from "react";
import { TASK_OPTIONS } from "../data/taskOptions";

export default function TaskMultiSelect({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    // close on click outside
    useEffect(() => {
        function handler(e) {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const toggleOption = (opt) => {
        if (!value.includes(opt)) {
            onChange([...value, opt]);
        } else {
            onChange(value.filter((v) => v !== opt));
        }
    };

    const label =
        value.length === 0
            ? "Select tasks"
            : value.length === 1
                ? value[0]
                : `${value.length} selected`;

    return (
        <div className="multiselect" ref={ref}>
            <button
                type="button"
                className="btn btn-small btn-outline"
                onClick={() => setOpen((o) => !o)}
            >
                {label}
            </button>
            {open && (
                <div className="multiselect-dropdown">
                    {TASK_OPTIONS.map((opt) => (
                        <label key={opt} className="multiselect-option">
                            <input
                                type="checkbox"
                                checked={value.includes(opt)}
                                onChange={() => toggleOption(opt)}
                            />
                            <span>{opt}</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}
