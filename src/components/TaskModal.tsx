import { useEffect, useState } from "react";

import type { Task } from "../types/task";
import type { CreateTaskData } from "../services/tasks";

interface TaskModalProps {
  open: boolean;
  mode: "create" | "edit";
  task?: Task | null;
  selectedDate: string;

  onClose: () => void;
  onSubmit: (task: CreateTaskData) => Promise<void>;
  onUpdate?: (
    id: number,
    task: CreateTaskData
  ) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
}

export default function TaskModal({
  open,
  mode,
  task,
  selectedDate,
  onClose,
  onSubmit,
  onUpdate,
  onDelete,
}: TaskModalProps) {
  const [title, setTitle] = useState("");

  const [status, setStatus] =
    useState<"todo" | "in_progress" | "done">("todo");

  const [priority, setPriority] =
    useState<"low" | "medium" | "high">("medium");

  const [dueDate, setDueDate] =
    useState(selectedDate);

  const [tags, setTags] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === "edit" && task) {
      setTitle(task.title);
      setStatus(task.status);
      setPriority(task.priority);
      setDueDate(task.due_date);
      setTags(task.tags);
    }

    if (mode === "create") {
      setTitle("");
      setStatus("todo");
      setPriority("medium");
      setDueDate(selectedDate);
      setTags("");
    }
  }, [mode, task, selectedDate]);

  if (!open) return null;

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setLoading(true);

    const data: CreateTaskData = {
      title,
      status,
      priority,
      due_date: dueDate,
      tags,
    };

    try {
      if (mode === "create") {
        await onSubmit(data);
      } else if (task && onUpdate) {
        await onUpdate(task.id, data);
      }

      onClose();
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!task || !onDelete) return;

    if (!confirm("Delete this task?")) return;

    await onDelete(task.id);

    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm">

      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">

        <h2 className="mb-6 text-2xl font-bold tracking-tight text-slate-800">
          {mode === "create"
            ? "Create Task"
            : "Edit Task"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          <input
            required
            value={title}
            onChange={(e) =>
              setTitle(e.target.value)
            }
            placeholder="Task title"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />

          <select
            value={status}
            onChange={(e) =>
              setStatus(
                e.target.value as
                  | "todo"
                  | "in_progress"
                  | "done"
              )
            }
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <option value="todo">
              To Do
            </option>

            <option value="in_progress">
              In Progress
            </option>

            <option value="done">
              Done
            </option>
          </select>

          <select
            value={priority}
            onChange={(e) =>
              setPriority(
                e.target.value as
                  | "low"
                  | "medium"
                  | "high"
              )
            }
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <option value="low">
              Low
            </option>

            <option value="medium">
              Medium
            </option>

            <option value="high">
              High
            </option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) =>
              setDueDate(e.target.value)
            }
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />

          <input
            value={tags}
            onChange={(e) =>
              setTags(e.target.value)
            }
            placeholder="Tags"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />

          <div className="flex justify-between pt-4">

            {mode === "edit" && (

              <button
                type="button"
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-5 py-2.5 font-medium text-white shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-lg active:scale-95"
              >
                Delete
              </button>

            )}

            <div className="ml-auto flex gap-3">

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md active:scale-95"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {loading
                  ? "Saving..."
                  : mode === "create"
                  ? "Create"
                  : "Save"}
              </button>

            </div>

          </div>

        </form>

      </div>

    </div>
  );
}