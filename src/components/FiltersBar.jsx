import React from "react";

export default function FiltersBar({ active, onChange }) {
    return (
        <div className="filters-row">
            <button
                className={`btn ${active === "today" ? "btn-primary" : ""}`}
                onClick={() => onChange("today")}
            >
                Today
            </button>

            <button
                className={`btn ${active === "tomorrow" ? "btn-primary" : ""}`}
                onClick={() => onChange("tomorrow")}
            >
                Tomorrow
            </button>

            <button
                className={`btn ${active === "7days" ? "btn-primary" : ""}`}
                onClick={() => onChange("7days")}
            >
                Next 7 Days
            </button>

            <button
                className={`btn ${active === "all" ? "btn-primary" : ""}`}
                onClick={() => onChange("all")}
            >
                All
            </button>
        </div>
    );
}
