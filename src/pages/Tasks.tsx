import { useEffect, useState } from "react";

import DashboardLayout from "../layouts/DashboardLayout";
import DateSelector from "../components/DateSelector";
import Board from "../components/Board";
import TaskModal from "../components/TaskModal";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/tasks";

import type { CreateTaskData } from "../services/tasks";
import type { Task } from "../types/task";

function Tasks() {
  const today = new Date().toISOString().split("T")[0];

  const [selectedDate, setSelectedDate] = useState(today);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const data = await getTasks();
      setTasks(data);
    } catch {
      setError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateTask(task: CreateTaskData) {
    await createTask(task);

    setModalOpen(false);

    await loadTasks();
  }

  async function handleUpdateTask(
    id: number,
    task: CreateTaskData
  ) {
    await updateTask(id, task);

    setModalOpen(false);
    setSelectedTask(null);

    await loadTasks();
  }

  async function handleDeleteTask(id: number) {
    await deleteTask(id);

    setModalOpen(false);
    setSelectedTask(null);

    await loadTasks();
  }

  async function handleStatusChange(
    taskId: number,
    newStatus: "todo" | "in_progress" | "done"
  ) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? { ...task, status: newStatus }
          : task
      )
    );

    await updateTask(taskId, {
      status: newStatus,
    });

    await loadTasks();
  }

  useEffect(() => {
    loadTasks();
  }, []);

  return (
    <DashboardLayout>
      <DateSelector
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onCreateTask={() => {
          setSelectedTask(null);
          setModalOpen(true);
        }}
      />

      <TaskModal
        open={modalOpen}
        mode={selectedTask ? "edit" : "create"}
        task={selectedTask}
        selectedDate={selectedDate}
        onClose={() => {
          setModalOpen(false);
          setSelectedTask(null);
        }}
        onSubmit={handleCreateTask}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
      />

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          Loading tasks...
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-100 p-4 text-red-600">
          {error}
        </div>
      ) : (
        <Board
          tasks={tasks}
          onStatusChange={handleStatusChange}
          onTaskClick={(task) => {
            setSelectedTask(task);
            setModalOpen(true);
          }}
        />
      )}
    </DashboardLayout>
  );
}

export default Tasks;