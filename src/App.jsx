import React, { useState } from "react";
import { CasesProvider } from "./context/CasesContext";
import Dashboard from "./components/Dashboard";
import CasesPage from "./components/CasesPage";
import TasksPage from "./components/TasksPage";
import CalendarPage from "./components/CalendarPage";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [tasksFilterFile, setTasksFilterFile] = useState(null);

  return (
    <CasesProvider>
      <div className="app-root">
        <header className="app-header">
          <h1>Case Manager</h1>

          {/* TOP NAVIGATION */}
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button className="btn btn-outline" onClick={() => setPage("dashboard")}>
              Dashboard
            </button>
            <button className="btn btn-outline" onClick={() => setPage("cases")}>
              Cases
            </button>
            <button className="btn btn-outline" onClick={() => {
              setTasksFilterFile(null);
              setPage("tasks");
            }}>
              Tasks
            </button>
          </div>
        </header>

        <main className="app-main">
          {page === "dashboard" && (
            <Dashboard
              openCasesPage={() => setPage("cases")}
              openTasksPage={() => setPage("tasks")}
            />
          )}


          {page === "cases" && (
            <CasesPage
              openTasksForFile={(fileNo) => {
                setTasksFilterFile(fileNo);
                setPage("tasks");
              }}
            />
          )}

          {page === "tasks" && (
            <TasksPage
              filterFile={tasksFilterFile}
              goBack={() => setPage("dashboard")}
            />
          )}

          {page === "calendar" && (
            <CalendarPage
              goBack={() => setPage("dashboard")}
            />
          )}
        </main>
      </div>
    </CasesProvider>
  );
}
