import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTask, deleteTask, getTasks, updateTask } from "../api/tasksApi";
import type { Task } from "../types";

const TASKS_QUERY_KEY = ["tasks"];

export function useTasks() {
  return useQuery({
    queryKey: TASKS_QUERY_KEY,
    queryFn: () => getTasks(20),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: (newTask) => {
      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, (old = []) => [
        {
          ...newTask,
          id: Date.now(),
        },
        ...old,
      ]);
    },
  });
}

export function useToggleTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, completed }: { id: number; completed: boolean }) =>
      updateTask(id, { completed }),
    onSuccess: (updatedTask, variables) => {
      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, (old = []) =>
        old.map((task) =>
          task.id === variables.id
            ? { ...task, completed: variables.completed }
            : task,
        ),
      );
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTask,
    onSuccess: (_, deletedId) => {
      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, (old = []) =>
        old.filter((task) => task.id !== deletedId),
      );
    },
  });
}

export function useClearCompleted() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // fake API ничего не делает, просто заглушка
      return true;
    },
    onSuccess: () => {
      queryClient.setQueryData<Task[]>(["tasks"], (old = []) =>
        old.filter((task) => !task.completed),
      );
    },
  });
}
