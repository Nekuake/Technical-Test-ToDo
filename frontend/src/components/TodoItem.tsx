import React, { useRef, useState } from "react";
import type { Todo } from "../types/todo";
import type { TodoChanges } from "../api/todo";
import { StarIcon, TrashIcon } from "./icons";

interface TodoItemProps {
  todo: Todo;
  toggleTodo: (id: string) => void;
  toggleFavorite: (id: string) => void;
  removeTodo: (id: string) => void;
  editTodo: (id: string, changes: TodoChanges) => void;
}

type Draft = Pick<Todo, "title" | "description">;

const iconButton =
  "p-1.5 rounded-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2";

const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  toggleTodo,
  toggleFavorite,
  removeTodo,
  editTodo,
}) => {
  const [draft, setDraft] = useState<Draft | null>(null);
  const editing = useRef(false);

  const startEdit = () => {
    editing.current = true;
    setDraft({ title: todo.title, description: todo.description });
  };

  const finishEdit = (save: boolean) => {
    if (!editing.current || !draft) return;
    editing.current = false;
    setDraft(null);
    const title = draft.title.trim();
    if (save && title && (title !== todo.title || draft.description !== todo.description)) {
      editTodo(todo.id, { title, description: draft.description });
    }
  };

  return (
    <li
      style={{ viewTransitionName: `todo-${todo.id}` }}
      className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50 transition focus-within:bg-white"
    >
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => toggleTodo(todo.id)}
        aria-label={`Mark "${todo.title}" as completed`}
        className="h-4 w-4 cursor-pointer accent-blue-500"
      />
      {draft ? (
        <div
          className="flex-1"
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && finishEdit(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") finishEdit(true);
            if (e.key === "Escape") finishEdit(false);
          }}
        >
          <input
            autoFocus
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            aria-label="Task title"
            maxLength={200}
            className="w-full bg-transparent focus:outline-none"
          />
          <input
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            placeholder="Description"
            aria-label="Task description"
            maxLength={500}
            className="w-full bg-transparent text-sm text-gray-500 focus:outline-none"
          />
        </div>
      ) : (
        <button
          onClick={startEdit}
          aria-label={`Edit "${todo.title}"`}
          className={`flex-1 text-left cursor-text rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
            todo.completed ? "line-through text-gray-400" : ""
          }`}
        >
          <span className="block">{todo.title}</span>
          {todo.description && (
            <span className="block text-sm text-gray-500">{todo.description}</span>
          )}
        </button>
      )}
      <div className="flex items-center gap-1">
        <button
          onClick={() => toggleFavorite(todo.id)}
          aria-label={todo.favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={todo.favorite}
          className={`${iconButton} ${
            todo.favorite ? "text-yellow-500" : "text-gray-400"
          } hover:bg-yellow-50 hover:text-yellow-500 focus-visible:ring-yellow-400`}
        >
          <StarIcon filled={todo.favorite} />
        </button>
        <button
          onClick={() => removeTodo(todo.id)}
          aria-label="Delete"
          className={`${iconButton} text-gray-400 hover:bg-red-50 hover:text-red-600 focus-visible:ring-red-400`}
        >
          <TrashIcon />
        </button>
      </div>
    </li>
  );
};

export default TodoItem;
