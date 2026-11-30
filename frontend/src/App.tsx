// src/App.tsx
import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import type { Todo } from "./types/todo";
import type { TodoChanges } from "./api/todo";
import { getTodos, createTodo, updateTodo, deleteTodo } from "./api/todo";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import Collapse from "./components/Collapse";
import Toasts from "./components/Toasts";
import { ChevronIcon } from "./components/icons";
import { useToasts } from "./hooks/useToasts";

const UNDO_MS = 5000;

const animate = (update: () => void) => {
  if (!document.startViewTransition) return update();
  document.startViewTransition(() => flushSync(update));
};

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);
  const [deleting, setDeleting] = useState<string[]>([]);
  const { toasts, toast, dismiss } = useToasts();

  const showError = useCallback((e: Error) => toast({ message: e.message }), [toast]);

  const refresh = useCallback(
    () => getTodos().then(setTodos).catch(showError),
    [showError]
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addTodo = () => {
    const value = title.trim();
    if (!value) return;
    setTitle("");
    createTodo(value)
      .then((todo) => {
        animate(() => setTodos((all) => [...all, todo]));
        toast({ message: "Added" });
      })
      .catch((e) => {
        setTitle(value);
        showError(e);
      });
  };

  const editTodo = (id: string, changes: TodoChanges) => {
    animate(() =>
      setTodos((all) => all.map((t) => (t.id === id ? { ...t, ...changes } : t)))
    );
    updateTodo(id, changes).catch((e) => {
      refresh();
      showError(e);
    });
  };

  const toggleTodo = (id: string) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;
    editTodo(id, { completed: !todo.completed });
    if (!todo.completed) {
      toast({ message: "Completed", undo: () => editTodo(id, { completed: false }) }, UNDO_MS);
    }
  };

  const toggleFavorite = (id: string) => {
    const todo = todos.find((t) => t.id === id);
    if (todo) editTodo(id, { favorite: !todo.favorite });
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
  const active = visible.filter((todo) => !todo.completed);
  const completed = visible.filter((todo) => todo.completed);
  const favorites = active.filter((todo) => todo.favorite);
  const others = active.filter((todo) => !todo.favorite);
  const listProps = { toggleTodo, toggleFavorite, removeTodo, editTodo };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="flex flex-col h-[min(44rem,calc(100dvh-2rem))] w-full max-w-2xl p-6 bg-white rounded-2xl shadow-xl">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">ToDo List</h1>

        <TodoForm title={title} setTitle={setTitle} addTodo={addTodo} />

        <div className="flex-1 min-h-0 -mr-6 pr-2 overflow-y-auto [scrollbar-gutter:stable]">
          {favorites.length > 0 && (
            <section className="mt-6">
              <h2 className="text-lg font-semibold mb-2 text-gray-700">Favorites</h2>
              <TodoList todos={favorites} {...listProps} />
            </section>
          )}

          <section className="mt-6">
            <h2 className="text-lg font-semibold mb-2 text-gray-700">Tasks</h2>
            <TodoList todos={others} {...listProps} />
          </section>

          {completed.length > 0 && (
            <section className="mt-6">
              <button
                onClick={() => setShowCompleted((open) => !open)}
                aria-expanded={showCompleted}
                aria-controls="completed-todos"
                className="flex items-center gap-1 mb-2 text-lg font-semibold text-gray-700 cursor-pointer hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-md"
              >
                <ChevronIcon open={showCompleted} />
                Completed
                <span className="ml-1 text-sm font-normal text-gray-400">{completed.length}</span>
              </button>
              <Collapse open={showCompleted} id="completed-todos">
                <TodoList todos={completed} {...listProps} />
              </Collapse>
            </section>
          )}
        </div>
      </div>

      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

export default App;
