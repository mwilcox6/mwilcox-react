
import { useMemo } from 'react';
import TodoListItem from './TodoListItem.jsx';

function TodoList({
  todoList,
  dataVersion,
  statusFilter,
  onCompleteTodo,
  onUpdateTodo,
}) {
  const filteredTodoList = useMemo(function () {
    return {
      version: dataVersion,
      todos: todoList.filter(function (todo) {
        if (statusFilter === 'active') {
          return !todo.isCompleted;
        }

        if (statusFilter === 'completed') {
          return todo.isCompleted;
        }

        return true;
      }),
    };
  }, [todoList, dataVersion, statusFilter]);

  if (filteredTodoList.todos.length === 0) {
    return <p>No todos found for this filter.</p>;
  }

  return (
    <ul>
      {filteredTodoList.todos.map(function (todo) {
        return (
          <TodoListItem
            key={todo.id}
            todo={todo}
            onCompleteTodo={onCompleteTodo}
            onUpdateTodo={onUpdateTodo}
          />
        );
      })}
    </ul>
  );
}

export default TodoList;
