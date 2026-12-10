import { addTask, completeTask, filterByStatus } from "./model.js";
const STORAGE_KEY = "typetasks_items";
// Load saved tasks or start empty
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentFilter = "all";
// Typed DOM references
const titleInput = document.getElementById("title");
const statusSelect = document.getElementById("status");
const addBtn = document.getElementById("add");
const chipsEl = document.getElementById("chips");
const listEl = document.getElementById("list");
const summaryEl = document.getElementById("summary");
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function advanceStatus(id) {
    tasks = tasks.map((task) => {
        if (task.id !== id)
            return task;
        if (task.status === "todo")
            return { ...task, status: "in-progress" };
        return completeTask([task], id)[0];
    });
    saveTasks();
    render();
}
function removeTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    render();
}
function renderChips() {
    const filters = ["all", "todo", "in-progress", "done"];
    chipsEl.innerHTML = "";
    for (const f of filters) {
        const btn = document.createElement("button");
        btn.textContent = f;
        btn.className = `chip ${currentFilter === f ? "active" : ""}`;
        btn.onclick = () => {
            currentFilter = f;
            render();
        };
        chipsEl.appendChild(btn);
    }
}
function render() {
    renderChips();
    const shown = currentFilter === "all" ? tasks : filterByStatus(tasks, currentFilter);
    summaryEl.textContent = `Showing ${shown.length} of ${tasks.length} total tasks`;
    listEl.innerHTML = "";
    for (const t of shown) {
        const li = document.createElement("li");
        li.className = "task";
        const span = document.createElement("span");
        span.textContent = t.title;
        span.className = `task-title ${t.status === "done" ? "done" : ""}`;
        const badge = document.createElement("span");
        badge.textContent = t.status;
        badge.className = `badge ${t.status}`;
        const advanceBtn = document.createElement("button");
        advanceBtn.textContent = "→";
        advanceBtn.className = "btn-action";
        advanceBtn.title = "Advance status";
        advanceBtn.onclick = () => advanceStatus(t.id);
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "✕";
        deleteBtn.className = "btn-action btn-delete";
        deleteBtn.title = "Delete task";
        deleteBtn.onclick = () => removeTask(t.id);
        li.append(span, badge, advanceBtn, deleteBtn);
        listEl.appendChild(li);
    }
}
addBtn.onclick = () => {
    const title = titleInput.value.trim();
    if (!title)
        return;
    const chosenStatus = statusSelect.value;
    tasks = addTask(tasks, title);
    // Apply chosen initial status if not "todo"
    if (chosenStatus !== "todo") {
        const lastId = tasks[tasks.length - 1].id;
        tasks = tasks.map((t) => (t.id === lastId ? { ...t, status: chosenStatus } : t));
    }
    titleInput.value = "";
    saveTasks();
    render();
};
render();
