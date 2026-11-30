import { useCallback, useState } from "react";

export interface Toast {
  id: number;
  message: string;
  undo?: () => void;
}

let nextId = 0;

export const useToasts = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback(
    (id: number) => setToasts((all) => all.filter((t) => t.id !== id)),
    []
  );

  const toast = useCallback(
    (toast: Omit<Toast, "id">, duration = 3000) => {
      const id = ++nextId;
      setToasts((all) => [...all.slice(-2), { ...toast, id }]);
      setTimeout(() => dismiss(id), duration);
    },
    [dismiss]
  );

  return { toasts, toast, dismiss };
};
