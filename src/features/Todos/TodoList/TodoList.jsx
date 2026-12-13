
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
        switch (statusFilter) {
          case 'active':
            return !todo.isCompleted;

          case 'completed':
            return todo.isCompleted;

          case 'all':
          default:
            return true;
        }
      }),
    };
  }, [todoList, dataVersion, statusFilter]);

  let emptyMessage;

  switch (statusFilter) {
    case 'active':
      emptyMessage = "No active todos. You're all caught up!";
      break;

    case 'completed':
      emptyMessage = 'No completed todos yet.';
      break;

    case 'all':
    default:
      emptyMessage = 'No todos have been added yet.';
      break;
  }

  if (filteredTodoList.todos.length === 0) {
    return <p>{emptyMessage}</p>;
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
