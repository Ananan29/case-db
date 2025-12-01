import { TASK_OPTIONS } from "../data/taskOptions";

// keys in localStorage
const CASES_KEY = "cm_cases_v1";
const TASKS_KEY = "cm_tasks_v1";

function seedData() {
    const existing = localStorage.getItem(CASES_KEY);
    if (existing) return;

    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    const plusDays = (n) => {
        const d = new Date(today);
        d.setDate(d.getDate() + n);
        return iso(d);
    };

    const cases = [
        {
            fileNo: "1",
            clientName: "Rohan Sharma",
            caseTitle: "Rohan vs XYZ Corp",
            forWhom: "Petitioner",
            forum: "Saket District Court",
            ndoh: plusDays(0),
            disposed: false,
            caseNumber: "CS-101/2024",
            comments: "Urgent – WS pending",
            engagementDate: iso(today),
            filesTill: "only this",
        },
        {
            fileNo: "2B",
            clientName: "Ananya Singh",
            caseTitle: "Ananya vs ABC Ltd",
            forWhom: "Respondent",
            forum: "Dwarka District Court",
            ndoh: plusDays(1),
            disposed: false,
            caseNumber: "CS-202/2024",
            comments: "",
            engagementDate: plusDays(-10),
            filesTill: "C",
        },
    ];

    const tasks = [
        {
            fileNo: "1",
            clientName: "Rohan Sharma",
            caseTitle: "Rohan vs XYZ Corp",
            tasks: [
                "WS to be filed",
                "Copies to be supplied",
                "",
                "",
                "",
                "",
                "",
                "",
                "",
                "",
            ],
        },
        {
            fileNo: "2B",
            clientName: "Ananya Singh",
            caseTitle: "Ananya vs ABC Ltd",
            tasks: ["OK", "", "", "", "", "", "", "", "", ""],
        },
    ];

    localStorage.setItem(CASES_KEY, JSON.stringify(cases));
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

seedData();

export async function getCases() {
    const raw = localStorage.getItem(CASES_KEY);
    return raw ? JSON.parse(raw) : [];
}

export async function getTasks() {
    const raw = localStorage.getItem(TASKS_KEY);
    return raw ? JSON.parse(raw) : [];
}

function saveCases(cases) {
    localStorage.setItem(CASES_KEY, JSON.stringify(cases));
}

function saveTasks(tasks) {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export async function upsertCase(caseObj) {
    const cases = await getCases();
    const idx = cases.findIndex((c) => c.fileNo === caseObj.fileNo);
    if (idx >= 0) {
        cases[idx] = caseObj;
    } else {
        cases.push(caseObj);
    }
    saveCases(cases);
    return caseObj;
}

// change file number across both tables
export async function updateFileNo(oldFileNo, newFileNo) {
    const cases = await getCases();
    const tasks = await getTasks();

    const caseIdx = cases.findIndex((c) => c.fileNo === oldFileNo);
    if (caseIdx >= 0) {
        cases[caseIdx].fileNo = newFileNo;
    }

    const taskIdx = tasks.findIndex((t) => t.fileNo === oldFileNo);
    if (taskIdx >= 0) {
        tasks[taskIdx].fileNo = newFileNo;
    }

    saveCases(cases);
    saveTasks(tasks);
}

export async function upsertTasksRow(fileNo, clientName, caseTitle, tasksArr) {
    const all = await getTasks();
    // compress tasks to max 10, no gaps
    const filtered = tasksArr.filter((t) => t && t.trim() !== "");
    const compact = [];
    for (let i = 0; i < 10; i++) {
        compact[i] = filtered[i] || "";
    }

    const idx = all.findIndex((t) => t.fileNo === fileNo);
    if (idx >= 0) {
        all[idx] = {
            ...all[idx],
            clientName,
            caseTitle,
            tasks: compact,
        };
    } else {
        all.push({
            fileNo,
            clientName,
            caseTitle,
            tasks: compact,
        });
    }
    saveTasks(all);
    return all.find((t) => t.fileNo === fileNo);
}

// helper: get tasks row for a single file
export async function getTasksForFile(fileNo) {
    const all = await getTasks();
    return all.find((t) => t.fileNo === fileNo) || null;
}

export function hasPendingTasks(tasksRow) {
    if (!tasksRow) return false;
    return tasksRow.tasks.some((t) => t && t !== "OK");
}
