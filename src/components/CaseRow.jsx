import React, { useState } from "react";
import { useCases } from "../context/CasesContext";
import CaseFormModal from "./CaseFormModal";
import TaskMultiSelect from "./TaskMultiSelect";
import Modal from "./Modal";

export default function CaseRow({
    caseObj,
    onOpen,
    onEdit,
    openTasksForFile,
}) {
    const { getTasksRowForFile, hasPendingTasksForFile, upsertTasks } = useCases();
    const fileNo = caseObj.fileNo;
    const tasksRow = getTasksRowForFile(fileNo);

    const pending = hasPendingTasksForFile(fileNo);
    const [showAddTasks, setShowAddTasks] = useState(false);
    const [selectedTasks, setSelectedTasks] = useState([]);

    const handleTaskDotClick = () => {
        if (pending) {
            openTasksForFile(fileNo);
        } else {
            // white → add task modal
            const initial = tasksRow ? tasksRow.tasks.filter((t) => t) : [];
            setSelectedTasks(initial);
            setShowAddTasks(true);
        }
    };

    const saveAddedTasks = async () => {
        await upsertTasks(
            caseObj.fileNo,
            caseObj.clientName,
            caseObj.caseTitle,
            selectedTasks
        );
        setShowAddTasks(false);
    };

    return (
        <>
            <tr>
                <td onClick={onOpen}>{fileNo}</td>
                <td onClick={onOpen}>{caseObj.clientName}</td>
                <td onClick={onOpen}>{caseObj.caseTitle}</td>
                <td onClick={onOpen}>{caseObj.ndoh}</td>

                <td className="actions-cell">
                    <button
                        className="btn-icon"
                        style={{ background: "transparent", border: "none" }}
                        onClick={handleTaskDotClick}
                    >
                        <div className={`task-dot ${pending ? "red" : "white"}`} />
                    </button>
                </td>
            </tr>

            {showAddTasks && (
                <Modal
                    title={`Tasks – ${fileNo}`}
                    onClose={() => setShowAddTasks(false)}
                    footer={
                        <>
                            <button className="btn btn-outline" onClick={() => setShowAddTasks(false)}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={saveAddedTasks}>
                                Save
                            </button>
                        </>
                    }
                >
                    <p style={{ marginBottom: "0.5rem" }}>
                        Add or update tasks for this case:
                    </p>

                    <TaskMultiSelect
                        value={selectedTasks}
                        onChange={setSelectedTasks}
                    />
                </Modal>
            )}
        </>
    );
}
