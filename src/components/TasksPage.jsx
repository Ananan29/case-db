import React, { useState, useMemo } from "react";
import { useCases } from "../context/CasesContext";
import TaskMultiSelect from "./TaskMultiSelect";
import Modal from "./Modal";

export default function TasksPage({ filterFile, goBack }) {
    const { cases, tasks, upsertTasks } = useCases();
    const [search, setSearch] = useState("");
    const [editRow, setEditRow] = useState(null); // fileNo
    const [selectedTasks, setSelectedTasks] = useState([]);

    // Filter tasks
    const rows = useMemo(() => {
        let list = [...tasks];

        // filter by selected file (when coming from red dot)
        if (filterFile) {
            list = list.filter((t) => t.fileNo === filterFile);
        }

        // search filter
        if (search.trim()) {
            const s = search.toLowerCase();
            list = list.filter(
                (t) =>
                    t.fileNo.toLowerCase().includes(s) ||
                    t.clientName.toLowerCase().includes(s) ||
                    t.caseTitle.toLowerCase().includes(s)
            );
        }

        // sort by file no (optional)
        return list.sort((a, b) => a.fileNo.localeCompare(b.fileNo));
    }, [tasks, filterFile, search]);

    // Open edit modal
    const openEdit = (row) => {
        setEditRow(row.fileNo);
        const cleaned = row.tasks.filter((t) => t && t.trim() !== "");
        setSelectedTasks(cleaned);
    };

    // Save the updated tasks
    const saveTaskUpdate = async () => {
        const row = tasks.find((t) => t.fileNo === editRow);
        if (!row) return;

        await upsertTasks(row.fileNo, row.clientName, row.caseTitle, selectedTasks);
        setEditRow(null);
    };

    return (
        <div>
            <button className="btn btn-outline" onClick={goBack}>
                ← Back
            </button>

            <h2 style={{ marginTop: "0.5rem" }}>Tasks</h2>

            {/* Search bar */}
            <input
                className="search-input"
                placeholder="Search cases..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ marginTop: "0.5rem" }}
            />

            {/* MAIN TABLE */}
            <div className="table-wrapper" style={{ marginTop: "1rem" }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>File No.</th>
                            <th>Client</th>
                            <th>Case Title</th>
                            <th>Tasks</th>
                            <th>Edit</th>
                        </tr>
                    </thead>

                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.fileNo}>
                                <td>{row.fileNo}</td>
                                <td>{row.clientName}</td>
                                <td>{row.caseTitle}</td>

                                <td>
                                    <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
                                        {row.tasks
                                            .filter((t) => t && t.trim() !== "")
                                            .map((t, i) => (
                                                <span key={i} className="chip">
                                                    {t}
                                                </span>
                                            ))}
                                        {row.tasks.every((t) => !t) && (
                                            <span className="chip">No tasks</span>
                                        )}
                                    </div>
                                </td>

                                <td className="actions-cell">
                                    <button className="btn btn-small btn-primary" onClick={() => openEdit(row)}>
                                        Edit
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* EDIT MODAL */}
            {editRow && (
                <Modal
                    title={`Edit Tasks — ${editRow}`}
                    onClose={() => setEditRow(null)}
                    footer={
                        <>
                            <button className="btn btn-outline" onClick={() => setEditRow(null)}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={saveTaskUpdate}>
                                Save
                            </button>
                        </>
                    }
                >
                    <TaskMultiSelect value={selectedTasks} onChange={setSelectedTasks} />
                </Modal>
            )}
        </div>
    );
}
