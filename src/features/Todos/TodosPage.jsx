
import { useState, useEffect, useCallback } from 'react';
import TodoList from './TodoList/TodoList.jsx';
import TodoForm from './TodoForm.jsx';
import SortBy from '../../shared/SortBy.jsx';
import FilterInput from '../../shared/FilterInput.jsx';
import useDebounce from '../../utils/useDebounce.js';

function TodosPage({ token }) {
  const [todoList, setTodoList] = useState([]);
  const [error, setError] = useState('');
  const [filterError, setFilterError] = useState('');
  const [isTodoListLoading, setIsTodoListLoading] = useState(false);

  // Sorting state
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');

  // Search state
  const [filterTerm, setFilterTerm] = useState('');
  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  // Cache invalidation state
  const [dataVersion, setDataVersion] = useState(0);

  const invalidateCache = useCallback(function () {
    console.log('Invalidating memo cache after todo mutation');
    setDataVersion(function (previousVersion) {
      return previousVersion + 1;
    });
  }, []);

  // Handle search input changes
  function handleFilterChange(newFilterTerm) {
    setFilterTerm(newFilterTerm);
  }

  // Fetch todos when the user logs in or changes filters/sorting
  useEffect(function () {
    async function fetchTodos() {
      setIsTodoListLoading(true);
      setError('');

      const paramsObject = {
        sortBy: sortBy,
        sortDirection: sortDirection,
        limit: 100,
      };

      if (debouncedFilterTerm) {
        paramsObject.find = debouncedFilterTerm;
      }

      const params = new URLSearchParams(paramsObject);

      try {
        const response = await fetch(`/api/tasks?${params}`, {
          headers: {
            'X-CSRF-TOKEN': token,
          },
          credentials: 'include',
        });

        if (response.status === 401) {
          throw new Error('Unauthorized. Please log in again.');
        }

        if (!response.ok) {
          throw new Error('Failed to fetch todos.');
        }

        const data = await response.json();
        setTodoList(data.tasks);
        setFilterError('');

      } catch (error) {
        if (
          debouncedFilterTerm ||
          sortBy !== 'createdAt' ||
          sortDirection !== 'desc'
        ) {
          setFilterError(
            `Error filtering/sorting todos: ${error.message}`
          );
        } else {
          setError(`Error fetching todos: ${error.message}`);
        }

      } finally {
        setIsTodoListLoading(false);
      }
    }

    if (token) {
      fetchTodos();
    }
  }, [token, sortBy, sortDirection, debouncedFilterTerm]);

  // Add a new todo
  async function addTodo(todoTitle) {
    const newTodo = {
      id: Date.now(),
      title: todoTitle,
      isCompleted: false,
    };

    setTodoList(function (previousTodos) {
      return [newTodo, ...previousTodos];
    });

    setError('');

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
        credentials: 'include',
        body: JSON.stringify({
          title: todoTitle,
          isCompleted: false,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to add todo.');
      }

      const savedTodo = data.task || data.todo || data;

      setTodoList(function (previousTodos) {
        return previousTodos.map(function (todo) {
          return todo.id === newTodo.id ? savedTodo : todo;
        });
      });

      invalidateCache();

    } catch (error) {
      setTodoList(function (previousTodos) {
        return previousTodos.filter(function (todo) {
          return todo.id !== newTodo.id;
        });
      });

      setError(error.message);
    }
  }

  // Complete an existing todo
  async function completeTodo(id) {
    const originalTodo = todoList.find(function (todo) {
      return todo.id === id;
    });

    if (!originalTodo) {
      return;
    }

    setTodoList(function (previousTodos) {
      return previousTodos.map(function (todo) {
        return todo.id === id
          ? { ...todo, isCompleted: true }
          : todo;
      });
    });

    setError('');

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
        credentials: 'include',
        body: JSON.stringify({
          isCompleted: true,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to complete todo.');
      }

      invalidateCache();

    } catch (error) {
      setTodoList(function (previousTodos) {
        return previousTodos.map(function (todo) {
          return todo.id === id ? originalTodo : todo;
        });
      });

      setError(error.message);
    }
  }

  // Update an existing todo
  async function updateTodo(editedTodo) {
    const originalTodo = todoList.find(function (todo) {
      return todo.id === editedTodo.id;
    });

    if (!originalTodo) {
      return;
    }

    setTodoList(function (previousTodos) {
      return previousTodos.map(function (todo) {
        return todo.id === editedTodo.id ? editedTodo : todo;
      });
    });

    setError('');

    try {
      const response = await fetch(`/api/tasks/${editedTodo.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
        credentials: 'include',
        body: JSON.stringify({
          title: editedTodo.title,
          isCompleted: editedTodo.isCompleted,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update todo.');
      }

      invalidateCache();

    } catch (error) {
      setTodoList(function (previousTodos) {
        return previousTodos.map(function (todo) {
          return todo.id === editedTodo.id ? originalTodo : todo;
        });
      });

      setError(error.message);
    }
  }

  return (
    <div>
      {error && (
        <div>
          <p>{error}</p>
          <button
            type="button"
            onClick={function () {
              setError('');
            }}
          >
            Clear Error
          </button>
        </div>
      )}

      {filterError && (
        <div>
          <p>{filterError}</p>

          <button
            type="button"
            onClick={function () {
              setFilterError('');
            }}
          >
            Clear Filter Error
          </button>

          <button
            type="button"
            onClick={function () {
              setFilterTerm('');
              setSortBy('createdAt');
              setSortDirection('desc');
              setFilterError('');
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {isTodoListLoading && <p>Loading todos...</p>}

      <SortBy
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortByChange={setSortBy}
        onSortDirectionChange={setSortDirection}
      />

      <FilterInput
        filterTerm={filterTerm}
        onFilterChange={handleFilterChange}
      />

      <TodoList
        todoList={todoList}
        dataVersion={dataVersion}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
      />

      <TodoForm onAddTodo={addTodo} />
    </div>
  );
}

export default TodosPage;
