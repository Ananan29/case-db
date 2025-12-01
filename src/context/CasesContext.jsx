import React, { createContext, useContext, useEffect, useState } from "react";
import {
    getCases,
    getTasks,
    upsertCase,
    upsertTasksRow,
    updateFileNo,
    getTasksForFile,
    hasPendingTasks,
} from "../api/mockApi";

const CasesContext = createContext(null);

export function CasesProvider({ children }) {
    const [cases, setCases] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const [c, t] = await Promise.all([getCases(), getTasks()]);
            setCases(c);
            setTasks(t);
            setLoading(false);
        }
        load();
    }, []);

    const refreshTasksForFile = async (fileNo) => {
        const row = await getTasksForFile(fileNo);
        setTasks((prev) => {
            const copy = [...prev];
            const idx = copy.findIndex((t) => t.fileNo === fileNo);
            if (idx >= 0) {
                if (row) {
                    copy[idx] = row;
                } else {
                    copy.splice(idx, 1);
                }
            } else if (row) {
                copy.push(row);
            }
            return copy;
        });
    };

    const value = {
        loading,
        cases,
        tasks,
        setCases,
        setTasks,
        upsertCase: async (caseObj) => {
            const saved = await upsertCase(caseObj);
            setCases((prev) => {
                const idx = prev.findIndex((c) => c.fileNo === saved.fileNo);
                if (idx >= 0) {
                    const copy = [...prev];
                    copy[idx] = saved;
                    return copy;
                } else {
                    return [...prev, saved];
                }
            });
            return saved;
        },
        upsertTasks: async (fileNo, clientName, caseTitle, arr) => {
            const savedRow = await upsertTasksRow(fileNo, clientName, caseTitle, arr);
            setTasks((prev) => {
                const idx = prev.findIndex((t) => t.fileNo === fileNo);
                if (idx >= 0) {
                    const copy = [...prev];
                    copy[idx] = savedRow;
                    return copy;
                } else {
                    return [...prev, savedRow];
                }
            });
            return savedRow;
        },
        updateFileNo: async (oldFileNo, newFileNo) => {
            await updateFileNo(oldFileNo, newFileNo);
            const [c, t] = await Promise.all([getCases(), getTasks()]);
            setCases(c);
            setTasks(t);
        },
        getTasksRowForFile: (fileNo) =>
            tasks.find((t) => t.fileNo === fileNo) || null,
        hasPendingTasksForFile: (fileNo) =>
            hasPendingTasks(tasks.find((t) => t.fileNo === fileNo)),
        refreshTasksForFile,
    };

    return (
        <CasesContext.Provider value={value}>{children}</CasesContext.Provider>
    );
}

export function useCases() {
    const ctx = useContext(CasesContext);
    if (!ctx) throw new Error("useCases must be used within CasesProvider");
    return ctx;
}
