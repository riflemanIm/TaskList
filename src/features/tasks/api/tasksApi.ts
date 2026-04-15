import { api } from "@/src/api/client";
import type { CreateTaskDto, Task } from "../types";

export async function getTasks(limit = 20): Promise<Task[]> {
  const response = await api.get<Task[]>("/todos", {
    params: { _limit: limit },
  });

  return response.data;
}

export async function createTask(payload: CreateTaskDto): Promise<Task> {
  const response = await api.post<Task>("/todos", {
    userId: payload.userId ?? 1,
    title: payload.title,
    completed: payload.completed ?? false,
  });

  return response.data;
}

export async function updateTask(
  id: number,
  payload: Partial<Task>,
): Promise<Task> {
  const response = await api.patch<Task>(`/todos/${id}`, payload);
  return response.data;
}

export async function deleteTask(id: number): Promise<void> {
  await api.delete(`/todos/${id}`);
}
