import React from "react";
import type { Todo } from "../types/todo";
import type { TodoChanges } from "../api/todo";
import TodoItem from "./TodoItem";

interface TodoListProps {
  todos: Todo[];
  toggleTodo: (id: string) => void;
  toggleFavorite: (id: string) => void;
  removeTodo: (id: string) => void;
  editTodo: (id: string, changes: TodoChanges) => void;
}

const TodoList: React.FC<TodoListProps> = ({
  todos,
  toggleTodo,
  toggleFavorite,
  removeTodo,
  editTodo,
}) => {
  return (
    <ul className="space-y-2">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          toggleTodo={toggleTodo}
          toggleFavorite={toggleFavorite}
          removeTodo={removeTodo}
          editTodo={editTodo}
        />
      ))}
    </ul>
  );
};

export default TodoList;
