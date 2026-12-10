let nextId = 1;
export function addTask(tasks, title) {
    const newTask = { id: nextId++, title, status: "todo" };
    return [...tasks, newTask];
}
export function completeTask(tasks, id) {
    return tasks.map((t) => t.id === id ? { ...t, status: "done" } : t);
}
export function filterByStatus(tasks, status) {
    return tasks.filter((t) => t.status === status);
}
export function deleteTask(tasks, id) {
    return tasks.filter((t) => t.id !== id);
}
export function countByStatus(tasks, status) {
    return tasks.filter((t) => t.status === status).length;
}
