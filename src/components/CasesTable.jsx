import React, { useState } from "react";
import CaseDetailsModal from "./CaseDetailsModal";
import CaseFormModal from "./CaseFormModal";
import CaseRow from "./CaseRow";

export default function CasesTable({ rows, loading, openTasksForFile }) {
    const [openCase, setOpenCase] = useState(null); // fileNo
    const [editFileNo, setEditFileNo] = useState(null);

    if (loading) return <p>Loading...</p>;
    if (!rows.length) return <p>No cases available.</p>;

    return (
        <div className="table-wrapper">
            <table className="table">
                <thead>
                    <tr>
                        <th>File No.</th>
                        <th>Client</th>
                        <th>Case Title</th>
                        <th>NDOH</th>
                        <th>Tasks</th>
                    </tr>
                </thead>

                <tbody>
                    {rows.map((c) => (
                        <CaseRow
                            key={c.fileNo}
                            caseObj={c}
                            onOpen={() => setOpenCase(c.fileNo)}
                            onEdit={() => setEditFileNo(c.fileNo)}
                            openTasksForFile={openTasksForFile}
                        />
                    ))}
                </tbody>
            </table>

            {openCase && (
                <CaseDetailsModal
                    fileNo={openCase}
                    onClose={() => setOpenCase(null)}
                    onEdit={() => {
                        setEditFileNo(openCase);
                        setOpenCase(null);
                    }}
                />
            )}

            {editFileNo && (
                <CaseFormModal
                    mode="edit"
                    initialFileNo={editFileNo}
                    onClose={() => setEditFileNo(null)}
                />
            )}
        </div>
    );
}
