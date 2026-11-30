// src/components/TodoForm.tsx
import React from "react";
import { PlusIcon, ReturnIcon } from "./icons";

interface TodoFormProps {
  title: string;
  setTitle: React.Dispatch<React.SetStateAction<string>>;
  addTodo: () => void;
}

const TodoForm: React.FC<TodoFormProps> = ({ title, setTitle, addTodo }) => {
  const hasTitle = title.trim() !== "";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        addTodo();
      }}
      onKeyDown={(e) => e.key === "Escape" && setTitle("")}
      className="group flex items-center gap-3 px-3 py-2 rounded-lg border border-dashed border-gray-300 transition focus-within:border-solid focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100"
    >
      <span className="text-gray-400 transition-colors group-focus-within:text-blue-500">
        <PlusIcon />
      </span>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New task"
        aria-label="New task"
        maxLength={200}
        className="flex-1 bg-transparent py-1 focus:outline-none"
      />
      <button
        type="submit"
        disabled={!hasTitle}
        aria-label="Add task"
        className={`p-1.5 rounded-md bg-blue-500 text-white transition cursor-pointer hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
          hasTitle ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"
        }`}
      >
        <ReturnIcon />
      </button>
    </form>
  );
};

export default TodoForm;
