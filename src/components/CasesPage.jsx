import React, { useState } from "react";
import { useCases } from "../context/CasesContext";
import FiltersBar from "./FiltersBar";
import CasesTable from "./CasesTable";
import CaseFormModal from "./CaseFormModal";

function todayISO() {
    return new Date().toISOString().slice(0, 10);
}
function addDaysISO(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
}

export default function CasesPage({ openTasksForFile }) {
    const { cases, loading } = useCases();
    const [filter, setFilter] = useState("today");
    const [search, setSearch] = useState("");
    const [showAdd, setShowAdd] = useState(false);

    const today = todayISO();
    const tomorrow = addDaysISO(1);
    const next7 = addDaysISO(7);

    function filteredCases() {
        let list = [...cases];

        if (filter === "today") list = list.filter((c) => c.ndoh === today);
        else if (filter === "tomorrow") list = list.filter((c) => c.ndoh === tomorrow);
        else if (filter === "7days") list = list.filter((c) => c.ndoh >= today && c.ndoh <= next7);

        if (search.trim()) {
            const s = search.toLowerCase();
            list = list.filter(
                (c) =>
                    c.fileNo.toLowerCase().includes(s) ||
                    c.clientName.toLowerCase().includes(s) ||
                    c.caseTitle.toLowerCase().includes(s)
            );
        }

        return list.sort((a, b) => a.ndoh.localeCompare(b.ndoh));
    }

    return (
        <div>
            <FiltersBar active={filter} onChange={setFilter} />

            <input
                className="search-input"
                placeholder="Search cases…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <div style={{ marginTop: "1rem" }}>
                <CasesTable
                    rows={filteredCases()}
                    loading={loading}
                    openTasksForFile={openTasksForFile}
                />
            </div>

            <button className="fab-add" onClick={() => setShowAdd(true)}>
                ➕ Add Case
            </button>

            {showAdd && <CaseFormModal mode="add" onClose={() => setShowAdd(false)} />}
        </div>
    );
}
