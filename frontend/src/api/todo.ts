import type { Todo } from "../types/todo";

const BASE_URL = `${import.meta.env.VITE_API_URL}/todos`;

export const getTodos = async (): Promise<Todo[]> => {
  const res = await fetch(BASE_URL);
  if (!res.ok) throw new Error("Error fetching todos");
  return res.json();
};

export type TodoChanges = Partial<
  Pick<Todo, "title" | "completed" | "description" | "favorite">
>;

export const createTodo = async (title: string): Promise<Todo> => {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error("Error creating todo");
  return res.json();
};

export const updateTodo = async (
  id: string,
  changes: TodoChanges
): Promise<Todo> => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(changes),
  });
  if (!res.ok) throw new Error("Error updating todo");
  return res.json();
};

export const deleteTodo = async (id: string): Promise<void> => {
  const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error deleting todo");
};
