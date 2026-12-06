
import { useMemo } from 'react';
import TodoListItem from './TodoListItem.jsx';

function TodoList({
  todoList,
  dataVersion,
  onCompleteTodo,
  onUpdateTodo,
}) {
  const filteredTodoList = useMemo(function () {
    console.log(`Recalculating filtered todos (v${dataVersion})`);

    return {
      version: dataVersion,
      todos: todoList.filter(function (todo) {
        return !todo.isCompleted;
      }),
    };
  }, [todoList, dataVersion]);

  return (
    filteredTodoList.todos.length === 0 ? (
      <p>Add todo above to get started</p>
    ) : (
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
    )
  );
}

export default TodoList;
