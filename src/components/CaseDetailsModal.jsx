import React from "react";
import Modal from "./Modal";
import { useCases } from "../context/CasesContext";

export default function CaseDetailsModal({
    fileNo,
    onClose,
    onEdit,
    onBack,
}) {
    const { cases, getTasksRowForFile, hasPendingTasksForFile } = useCases();
    const caseObj = cases.find((c) => c.fileNo === fileNo);
    const tasksRow = getTasksRowForFile(fileNo);
    const hasPending = hasPendingTasksForFile(fileNo);

    if (!caseObj) return null;

    return (
        <Modal
            title={`Case: ${caseObj.fileNo}`}
            onClose={onClose}
            onBack={onBack}
            footer={
                <>
                    <button className="btn btn-outline" onClick={onClose}>
                        Close
                    </button>
                    <button className="btn btn-primary" onClick={onEdit}>
                        Edit
                    </button>
                </>
            }
        >
            <div className="form-grid">
                <Info label="File No." value={caseObj.fileNo} />
                <Info label="Client Name" value={caseObj.clientName} />
                <Info label="Case Title" value={caseObj.caseTitle} />
                <Info label="For" value={caseObj.forWhom} />
                <Info label="Forum/District" value={caseObj.forum} />
                <Info label="NDOH" value={caseObj.ndoh} />
                <Info
                    label="Disposed?"
                    value={caseObj.disposed ? "Yes" : "No"}
                />
                <Info label="Case Number" value={caseObj.caseNumber} />
                <Info label="Date of engagement" value={caseObj.engagementDate} />
                <Info label="Files till" value={caseObj.filesTill} />
            </div>

            {caseObj.comments && (
                <div style={{ marginTop: "0.75rem" }}>
                    <div
                        style={{
                            fontSize: "0.8rem",
                            color: "#4b5563",
                            marginBottom: "0.2rem",
                        }}
                    >
                        Comments
                    </div>
                    <div
                        style={{
                            padding: "0.4rem 0.5rem",
                            borderRadius: "0.5rem",
                            background: "#f3f4f6",
                            fontSize: "0.85rem",
                        }}
                    >
                        {caseObj.comments}
                    </div>
                </div>
            )}

            <div style={{ marginTop: "0.75rem" }}>
                <div
                    style={{
                        fontSize: "0.8rem",
                        color: "#4b5563",
                        marginBottom: "0.2rem",
                    }}
                >
                    Tasks
                </div>
                {tasksRow ? (
                    <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
                        {tasksRow.tasks
                            .filter((t) => t && t.trim() !== "")
                            .map((t, i) => (
                                <span key={i} className="chip">
                                    {t}
                                </span>
                            ))}
                        {!hasPending && <span className="chip">No pending tasks</span>}
                    </div>
                ) : (
                    <span className="chip">No tasks added yet</span>
                )}
            </div>
        </Modal>
    );
}

function Info({ label, value }) {
    return (
        <div className="form-group">
            <label>{label}</label>
            <div style={{ fontSize: "0.85rem" }}>{value || "—"}</div>
        </div>
    );
}
