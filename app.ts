import { Task, TaskStatus, addTask, completeTask, filterByStatus } from "./model.js";

const STORAGE_KEY = "typetasks_items";

// Load saved tasks or start empty
let tasks: Task[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentFilter: "all" | TaskStatus = "all";

// Typed DOM references
const titleInput = document.getElementById("title") as HTMLInputElement;
const statusSelect = document.getElementById("status") as HTMLSelectElement;
const addBtn = document.getElementById("add") as HTMLButtonElement;
const chipsEl = document.getElementById("chips") as HTMLDivElement;
const listEl = document.getElementById("list") as HTMLUListElement;
const summaryEl = document.getElementById("summary") as HTMLParagraphElement;

function saveTasks(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function advanceStatus(id: number): void {
  tasks = tasks.map((task) => {
    if (task.id !== id) return task;
    if (task.status === "todo") return { ...task, status: "in-progress" };
    return completeTask([task], id)[0];
  });
  saveTasks();
  render();
}

function removeTask(id: number): void {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  render();
}

function renderChips(): void {
  const filters: ("all" | TaskStatus)[] = ["all", "todo", "in-progress", "done"];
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

function render(): void {
  renderChips();

  const shown: Task[] =
    currentFilter === "all" ? tasks : filterByStatus(tasks, currentFilter);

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
  if (!title) return;

  const chosenStatus = statusSelect.value as TaskStatus;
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
