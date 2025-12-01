import React, { useState, useMemo } from "react";
import { useCases } from "../context/CasesContext";
import Modal from "./Modal";
import CaseDetailsModal from "./CaseDetailsModal";
import CaseFormModal from "./CaseFormModal";

export default function CalendarPage({ goBack, hideBackButton }) {
    const { cases } = useCases();

    // Today's info
    const today = new Date();
    const todayISO = today.toISOString().slice(0, 10);
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth());

    const [openDate, setOpenDate] = useState(null); // YYYY-MM-DD
    const [openCase, setOpenCase] = useState(null); // fileNo
    const [openEdit, setOpenEdit] = useState(null); // fileNo for case form modal

    const toISO = (d) => d.toISOString().slice(0, 10);
    const getMonthName = (m) =>
        new Date(2020, m, 1).toLocaleString("en", { month: "long" });

    // month days
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startWeekday = firstDay.getDay();
    const totalDays = lastDay.getDate();

    // calendar cells
    const calendarCells = useMemo(() => {
        const cells = [];
        for (let i = 0; i < startWeekday; i++) cells.push(null);

        for (let d = 1; d <= totalDays; d++) {
            const dateObj = new Date(year, month, d);
            cells.push({
                day: d,
                iso: toISO(dateObj),
            });
        }
        return cells;
    }, [year, month]);

    // group cases by date
    const casesByDate = useMemo(() => {
        const map = {};
        cases.forEach((c) => {
            if (!c.ndoh) return;
            if (!map[c.ndoh]) map[c.ndoh] = [];
            map[c.ndoh].push(c);
        });
        return map;
    }, [cases]);

    const prevMonth = () => {
        if (month === 0) {
            setMonth(11);
            setYear((y) => y - 1);
        } else setMonth((m) => m - 1);
    };

    const nextMonth = () => {
        if (month === 11) {
            setMonth(0);
            setYear((y) => y + 1);
        } else setMonth((m) => m + 1);
    };

    // close EVERYTHING
    const closeAllPopups = () => {
        setOpenCase(null);
        setOpenDate(null);
        setOpenEdit(null);
    };

    return (
        <div>
            {/* Back button */}
            {!hideBackButton && (
                <button className="btn btn-outline" onClick={goBack}>
                    ← Back
                </button>
            )}

            {/* Month navigation */}
            <div
                style={{
                    marginTop: hideBackButton ? "0" : "1rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                }}
            >
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    {/* Prev month */}
                    <button className="btn btn-outline" onClick={prevMonth}>
                        ←
                    </button>

                    {/* TODAY button (only if not on current month/year) */}
                    {!(month === currentMonth && year === currentYear) && (
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setMonth(currentMonth);
                                setYear(currentYear);
                            }}
                        >
                            Today
                        </button>
                    )}
                </div>

                {/* Centered month + year */}
                <h2 style={{ margin: 0 }}>
                    {getMonthName(month)} {year}
                </h2>

                {/* Next month */}
                <button className="btn btn-outline" onClick={nextMonth}>
                    →
                </button>
            </div>

            {/* Week labels */}
            <div className="calendar-grid" style={{ marginTop: "1rem", gridTemplateRows: "auto" }}>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((w) => (
                    <div key={w} style={{ textAlign: "center", fontSize: "0.8rem" }}>
                        <b>{w}</b>
                    </div>
                ))}
            </div>

            {/* Calendar days */}
            <div className="calendar-grid" style={{ marginTop: "0.4rem" }}>
                {calendarCells.map((cell, i) =>
                    cell ? (
                        <div
                            key={i}
                            className={`calendar-day ${cell.iso === todayISO ? "today-highlight" : ""
                                }`}
                            onClick={() => setOpenDate(cell.iso)}
                        >
                            <div className="calendar-day-header">
                                <span>{cell.day}</span>
                            </div>

                            {(casesByDate[cell.iso] || []).map((c) => (
                                <div key={c.fileNo} className="calendar-event">
                                    {c.clientName}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div key={i} className="calendar-day" style={{ background: "transparent" }} />
                    )
                )}
            </div>

            {/* DATE POPUP */}
            {openDate && (
                <Modal
                    title={`Cases on ${openDate}`}
                    onClose={closeAllPopups}
                    hideCloseIcon={true}
                    footer={
                        <button className="btn btn-outline" onClick={closeAllPopups}>
                            Close
                        </button>
                    }
                >
                    {!(casesByDate[openDate] || []).length && <p>No cases scheduled.</p>}

                    {(casesByDate[openDate] || []).map((c) => (
                        <div
                            key={c.fileNo}
                            style={{
                                padding: "0.5rem 0.7rem",
                                marginBottom: "0.4rem",
                                background: "#f3f4f6",
                                borderRadius: "0.55rem",
                                cursor: "pointer",
                            }}
                            onClick={() => {
                                setOpenCase(c.fileNo);
                            }}
                        >
                            <b>{c.fileNo}</b> — {c.clientName}
                            <div style={{ fontSize: "0.8rem", color: "#4b5563" }}>
                                {c.caseTitle}
                            </div>
                        </div>
                    ))}
                </Modal>
            )}

            {/* CASE INFO POPUP */}
            {openCase && (
                <CaseDetailsModal
                    fileNo={openCase}
                    hideCloseIcon={true}
                    onClose={closeAllPopups}
                    onBack={() => setOpenCase(null)}
                    onEdit={() => {
                        setOpenEdit(openCase);  // open edit form
                        setOpenCase(null);
                        setOpenDate(null);
                    }}
                />
            )}

            {/* EDIT FORM (and Cancel → goes back to case info) */}
            {openEdit && (
                <CaseFormModal
                    mode="edit"
                    initialFileNo={openEdit}
                    onClose={() => {
                        setOpenEdit(null);
                        setOpenCase(openEdit);
                    }}
                />
            )}
        </div>
    );
}
