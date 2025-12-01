import React, { useState } from "react";
import CalendarPage from "./CalendarPage";
import CaseFormModal from "./CaseFormModal";

export default function Dashboard({ openCasesPage, openTasksPage, goToCalendar }) {
    const [showAdd, setShowAdd] = useState(false);

    return (
        <div>
            {/* Calendar shown directly on dashboard */}
            <CalendarPage
                hideBackButton
                goBack={() => { }}
            />

            {/* Buttons under calendar */}
            <div style={{ marginTop: "1.5rem", display: "flex", gap: "1rem" }}>
                <button className="btn btn-primary" onClick={openCasesPage}>
                    Go to Cases Page
                </button>

                <button className="btn btn-outline" onClick={openTasksPage}>
                    Go to Tasks Page
                </button>
            </div>

            {/* Floating Add Button */}
            <button className="fab-add" onClick={() => setShowAdd(true)}>
                ➕ Add Case
            </button>

            {showAdd && (
                <CaseFormModal
                    mode="add"
                    onClose={() => setShowAdd(false)}
                />
            )}
        </div>
    );
}
