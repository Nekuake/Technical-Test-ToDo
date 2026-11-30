import React from "react";
import type { Todo } from "../types/todo";
import { TrashIcon } from "./icons";

interface TodoItemProps {
  todo: Todo;
  toggleTodo: (id: string) => void;
  removeTodo: (id: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, toggleTodo, removeTodo }) => {
  return (
    <li
      style={{ viewTransitionName: `todo-${todo.id}` }}
      className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50"
    >
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => toggleTodo(todo.id)}
        aria-label={`Mark "${todo.title}" as completed`}
        className="h-4 w-4 cursor-pointer accent-blue-500"
      />
      <span className={`flex-1 ${todo.completed ? "line-through text-gray-400" : ""}`}>
        {todo.title}
      </span>
      <button
        onClick={() => removeTodo(todo.id)}
        aria-label="Delete"
        className="p-1.5 rounded-md text-gray-400 transition-colors cursor-pointer hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
      >
        <TrashIcon />
      </button>
    </li>
  );
};

export default TodoItem;
