// src/App.tsx
import { useState } from "react";
import { flushSync } from "react-dom";
import type { Todo } from "./types/todo";
import { getTodos, createTodo, updateTodoStatus, deleteTodo } from "./api/todo";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import Toasts from "./components/Toasts";
import { useToasts } from "./hooks/useToasts";

const UNDO_MS = 5000;

const animate = (update: () => void) => {
  if (!document.startViewTransition) return update();
  document.startViewTransition(() => flushSync(update));
};

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [deleting, setDeleting] = useState<string[]>([]);
  const { toasts, toast, dismiss } = useToasts();

  const showError = (e: Error) => toast({ message: e.message });

  const loadTodos = () => {
    getTodos().then((data) => {
      setTodos(data);
    });
  };

  const addTodo = () => {
    if (!title.trim()) return;
    createTodo(title)
      .then(() => setTitle(""))
      .catch(showError);
  };

  const toggleTodo = (id: string) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    updateTodoStatus(id, !todo.completed).then((updated) => {
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });
  };

  const removeTodo = (id: string) => {
    const restore = () => setDeleting((ids) => ids.filter((i) => i !== id));
    animate(() => setDeleting((ids) => [...ids, id]));
    const timer = setTimeout(
      () =>
        deleteTodo(id)
          .then(() => {
            setTodos((all) => all.filter((t) => t.id !== id));
            restore();
          })
          .catch((e) => {
            animate(restore);
            showError(e);
          }),
      UNDO_MS
    );
    toast(
      {
        message: "Deleted",
        undo: () => {
          clearTimeout(timer);
          animate(restore);
        },
      },
      UNDO_MS
    );
  };

  const visible = todos.filter((todo) => !deleting.includes(todo.id));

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
          <div className="mt-6">
            <TodoList todos={visible} toggleTodo={toggleTodo} removeTodo={removeTodo} />
          </div>
        </div>
      </div>

      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

export default App;
