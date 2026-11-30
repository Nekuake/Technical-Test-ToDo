import React from "react";
import type { Toast } from "../hooks/useToasts";
import { UndoIcon } from "./icons";

interface ToastsProps {
  toasts: Toast[];
  dismiss: (id: number) => void;
}

const Toasts: React.FC<ToastsProps> = ({ toasts, dismiss }) => (
  <ul
    aria-live="polite"
    className="fixed bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
  >
    {toasts.map((t) => (
      <li
        key={t.id}
        className="flex items-center gap-3 px-4 py-2 rounded-lg bg-gray-900 text-sm text-white shadow-lg transition duration-300 starting:opacity-0 starting:translate-y-2"
      >
        {t.message}
        {t.undo && (
          <button
            onClick={() => {
              t.undo?.();
              dismiss(t.id);
            }}
            aria-label="Undo"
            className="-mr-2 p-1 rounded-md text-gray-300 transition-colors cursor-pointer hover:bg-gray-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
          >
            <UndoIcon />
          </button>
        )}
      </li>
    ))}
  </ul>
);

export default Toasts;
