import { useCallback, useEffect, useState } from "react";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import { createTask, listTasks, updateTask, deleteTask } from "./api.js";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setTasks(await listTasks());
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const run = async (action) => {
    try {
      await action();
      setEditingTask(null);
      setError(null);
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleCreate = (data) => run(() => createTask(data));
  const handleUpdate = (id, data) => run(() => updateTask(id, data));
  const handleDelete = (id) => run(() => deleteTask(id));
  const handleToggle = (task) =>
    run(() => updateTask(task.id, { ...task, done: !task.done }));

  return (
    <main className="app">
      <h1>Task Manager</h1>
      <p className="subtitle">Spring Boot + React CRUD demo</p>

      <TaskForm
        task={editingTask}
        onSubmit={
          editingTask
            ? (data) => handleUpdate(editingTask.id, data)
            : handleCreate
        }
        onCancel={() => setEditingTask(null)}
      />

      {error && <div className="error">{error}</div>}
      {loading ? (
        <p className="muted">Loading tasks…</p>
      ) : (
        <TaskList
          tasks={tasks}
          onEdit={setEditingTask}
          onDelete={handleDelete}
          onToggle={handleToggle}
        />
      )}
    </main>
  );
}