import api from "./api";
import type { Task } from "../types/task";

export interface CreateTaskData {
  title: string;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high";
  due_date: string;
  tags: string;
}

export async function getTasks(): Promise<Task[]> {
  const response = await api.get<Task[]>("/tasks/");
  return response.data;
}

export async function createTask(data: CreateTaskData) {
  const response = await api.post("/tasks/", data);
  return response.data;
}

export async function updateTask(
  id: number,
  data: Partial<CreateTaskData>
) {
  const response = await api.patch(`/tasks/${id}/`, data);
  return response.data;
}

export async function deleteTask(id: number) {
  await api.delete(`/tasks/${id}/`);
}