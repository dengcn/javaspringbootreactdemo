const API_BASE = "http://localhost:18081/api/tasks";

async function handle(res) {
  if (res.status === 204) return null;
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      body?.fieldErrors && Object.keys(body.fieldErrors).length > 0
        ? Object.values(body.fieldErrors).join(", ")
        : body?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return body;
}

export const listTasks = () => fetch(API_BASE).then(handle);

export const createTask = (task) =>
  fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  }).then(handle);

export const updateTask = (id, task) =>
  fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  }).then(handle);

export const deleteTask = (id) =>
  fetch(`${API_BASE}/${id}`, { method: "DELETE" }).then(handle);