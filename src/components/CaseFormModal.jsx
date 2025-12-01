import React, { useEffect, useState } from "react";
import Modal from "./Modal";
import { useCases } from "../context/CasesContext";

const FILES_TILL_OPTIONS = ["only this"].concat(
    Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))
);

export default function CaseFormModal({
    mode, // "add" | "edit"
    initialFileNo,
    onClose,
}) {
    const {
        cases,
        upsertCase,
        updateFileNo,
        getTasksRowForFile,
        upsertTasks,
    } = useCases();

    const existing =
        mode === "edit"
            ? cases.find((c) => c.fileNo === initialFileNo)
            : null;

    const [form, setForm] = useState({
        fileNo: existing?.fileNo || "",
        clientName: existing?.clientName || "",
        caseTitle: existing?.caseTitle || "",
        forWhom: existing?.forWhom || "",
        forum: existing?.forum || "",
        ndoh: existing?.ndoh || "",
        disposed: existing?.disposed || false,
        caseNumber: existing?.caseNumber || "",
        comments: existing?.comments || "",
        engagementDate: existing?.engagementDate || "",
        filesTill: existing?.filesTill || "only this",
    });

    const [fileLocked, setFileLocked] = useState(mode === "edit");
    const [error, setError] = useState("");
    const [confirmExisting, setConfirmExisting] = useState(null); // case object if duplicate in add-mode

    useEffect(() => {
        if (mode === "add") setFileLocked(false);
    }, [mode]);

    const handleChange = (field, value) => {
        setForm((f) => ({ ...f, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.fileNo.trim()) {
            setError("File number is required.");
            return;
        }
        if (!form.clientName.trim()) {
            setError("Client name is required.");
            return;
        }
        if (!form.caseTitle.trim()) {
            setError("Case title is required.");
            return;
        }

        if (mode === "add") {
            const exists = cases.find((c) => c.fileNo === form.fileNo);
            if (exists) {
                setConfirmExisting(exists);
                return;
            }
        }

        // proceed with save
        await saveCase();
    };

    const saveCase = async () => {
        const caseObj = {
            ...form,
            disposed: Boolean(form.disposed),
        };
        const oldFileNo =
            mode === "edit" ? existing?.fileNo : form.fileNo;

        // handle File No change in edit mode
        if (mode === "edit" && oldFileNo !== form.fileNo) {
            // update across both tables
            await updateFileNo(oldFileNo, form.fileNo);
        }

        await upsertCase(caseObj);

        // ensure tasks row always has correct client + title if it exists
        const tasksRow = getTasksRowForFile(caseObj.fileNo);
        if (tasksRow) {
            await upsertTasks(
                caseObj.fileNo,
                caseObj.clientName,
                caseObj.caseTitle,
                tasksRow.tasks
            );
        }

        onClose();
    };

    const handleConfirmUseExisting = async (editInstead) => {
        if (!confirmExisting) return;
        if (editInstead) {
            // switch into edit mode like user clicked edit on that file
            // we just overwrite current form with existing
            setForm({
                fileNo: confirmExisting.fileNo,
                clientName: confirmExisting.clientName,
                caseTitle: confirmExisting.caseTitle,
                forWhom: confirmExisting.forWhom,
                forum: confirmExisting.forum,
                ndoh: confirmExisting.ndoh,
                disposed: confirmExisting.disposed,
                caseNumber: confirmExisting.caseNumber,
                comments: confirmExisting.comments,
                engagementDate: confirmExisting.engagementDate,
                filesTill: confirmExisting.filesTill,
            });
            setConfirmExisting(null);
            setFileLocked(true);
        } else {
            // user wants to go back and fix file number etc
            setConfirmExisting(null);
            // do nothing else; their form stays as is
        }
    };

    return (
        <>
            <Modal
                title={
                    mode === "add"
                        ? "Add New Case"
                        : `Edit Case – ${existing?.fileNo || ""}`
                }
                onClose={onClose}
                footer={
                    <>
                        <button className="btn btn-outline" onClick={onClose}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" onClick={handleSubmit}>
                            Save
                        </button>
                    </>
                }
            >
                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <div className="form-group">
                            <label>File No.</label>
                            <div style={{ display: "flex", gap: "0.4rem" }}>
                                <input
                                    type="text"
                                    value={form.fileNo}
                                    onChange={(e) =>
                                        !fileLocked &&
                                        handleChange("fileNo", e.target.value.toUpperCase())
                                    }
                                    disabled={fileLocked}
                                    style={{ flex: 1 }}
                                />
                                <button
                                    type="button"
                                    className="btn btn-small btn-outline"
                                    onClick={() => setFileLocked((v) => !v)}
                                >
                                    {fileLocked ? "🔒" : "🔓"}
                                </button>
                            </div>
                        </div>
                        <Input
                            label="Client Name"
                            value={form.clientName}
                            onChange={(v) => handleChange("clientName", v)}
                        />
                        <Input
                            label="Case Title"
                            value={form.caseTitle}
                            onChange={(v) => handleChange("caseTitle", v)}
                        />
                        <Input
                            label="For"
                            value={form.forWhom}
                            onChange={(v) => handleChange("forWhom", v)}
                        />
                        <Input
                            label="Forum/District"
                            value={form.forum}
                            onChange={(v) => handleChange("forum", v)}
                        />
                        <Input
                            label="NDOH"
                            type="date"
                            value={form.ndoh}
                            onChange={(v) => handleChange("ndoh", v)}
                        />
                        <div className="form-group">
                            <label>Disposed?</label>
                            <select
                                value={form.disposed ? "yes" : "no"}
                                onChange={(e) =>
                                    handleChange("disposed", e.target.value === "yes")
                                }
                            >
                                <option value="no">No</option>
                                <option value="yes">Yes</option>
                            </select>
                        </div>
                        <Input
                            label="Case Number"
                            value={form.caseNumber}
                            onChange={(v) => handleChange("caseNumber", v)}
                        />
                        <Input
                            label="Date of engagement"
                            type="date"
                            value={form.engagementDate}
                            onChange={(v) => handleChange("engagementDate", v)}
                        />
                        <div className="form-group">
                            <label>Files till</label>
                            <select
                                value={form.filesTill}
                                onChange={(e) => handleChange("filesTill", e.target.value)}
                            >
                                {FILES_TILL_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                        {opt}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group" style={{ marginTop: "0.75rem" }}>
                        <label>Comments</label>
                        <textarea
                            value={form.comments}
                            onChange={(e) => handleChange("comments", e.target.value)}
                        />
                    </div>

                    {error && (
                        <div style={{ marginTop: "0.75rem", color: "#b91c1c" }}>
                            {error}
                        </div>
                    )}
                </form>
            </Modal>

            {confirmExisting && (
                <Modal
                    title="File already exists"
                    onClose={() => handleConfirmUseExisting(false)}
                >
                    <p style={{ fontSize: "0.9rem" }}>
                        A case with file number <b>{confirmExisting.fileNo}</b> already
                        exists. Do you want to edit that existing case instead?
                    </p>
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: "0.5rem",
                            marginTop: "0.75rem",
                        }}
                    >
                        <button
                            className="btn btn-outline"
                            onClick={() => handleConfirmUseExisting(false)}
                        >
                            No, go back to form
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={() => handleConfirmUseExisting(true)}
                        >
                            Yes, load existing
                        </button>
                    </div>
                </Modal>
            )}
        </>
    );
}

function Input({ label, value, onChange, type = "text" }) {
    return (
        <div className="form-group">
            <label>{label}</label>
            <input
                type={type}
                value={value || ""}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}
