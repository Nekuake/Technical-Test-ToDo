// src/App.tsx
import { useState } from "react";
import type { Todo } from "./types/todo";
import { getTodos, createTodo, updateTodoStatus } from "./api/todo";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadTodos = () => {
    getTodos().then((data) => {
      setTodos(data);
    });
  };

  const addTodo = () => {
    if (!title.trim()) return;
    createTodo(title)
      .then(() => {
        setTitle("");
        setError(null);
      })
      .catch((e: Error) => setError(e.message));
  };

  const toggleTodo = (id: string) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    updateTodoStatus(id, !todo.completed).then((updated) => {
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="flex flex-col h-[min(44rem,calc(100dvh-2rem))] w-full max-w-2xl p-6 bg-white rounded-2xl shadow-xl">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">ToDo List</h1>

        <div className="flex gap-2">
          <div className="flex-1">
            <TodoForm title={title} setTitle={setTitle} addTodo={addTodo} />
          </div>
          <button
            onClick={loadTodos}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition cursor-pointer"
          >
            Load Tasks
          </button>
        </div>

        <div className="flex-1 min-h-0 -mr-6 pr-2 overflow-y-auto [scrollbar-gutter:stable]">
          {error && <p role="alert" className="mt-6 text-red-600">{error}</p>}
          <div className="mt-6">
            <TodoList todos={todos} toggleTodo={toggleTodo} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
