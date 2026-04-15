export type Task = {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
};

export type CreateTaskDto = {
  title: string;
  completed?: boolean;
  userId?: number;
};
