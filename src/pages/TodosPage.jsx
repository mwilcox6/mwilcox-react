
import { useReducer, useEffect } from 'react';
import { useSearchParams } from 'react-router';

import TodoList from '../features/Todos/TodoList/TodoList.jsx';
import TodoForm from '../features/Todos/TodoForm.jsx';
import SortBy from '../shared/SortBy.jsx';
import FilterInput from '../shared/FilterInput.jsx';
import StatusFilter from '../shared/StatusFilter.jsx';
import useDebounce from '../utils/useDebounce.js';
import { useAuth } from '../contexts/AuthContext.jsx';

import {
  todoReducer,
  initialTodoState,
  TODO_ACTIONS,
} from '../reducers/todoReducer.js';
import styles from './TodosPage.module.css';

function TodosPage() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [state, dispatch] = useReducer(todoReducer, initialTodoState);

  const {
    todoList,
    error,
    filterError,
    isTodoListLoading,
    sortBy,
    sortDirection,
    filterTerm,
    dataVersion,
  } = state;

  const statusFilter = searchParams.get('status') || 'all';

  const pageParam = parseInt(searchParams.get('page') ?? '0', 10);
  const limitParam = parseInt(searchParams.get('limit') ?? '99', 10);

  const page = Number.isFinite(pageParam) && pageParam >= 0
    ? pageParam
    : 0;

  const limit = Number.isFinite(limitParam) && limitParam > 0
    ? limitParam
    : 99;

  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  // Keep page and limit in the URL.
  useEffect(function () {
    if (!searchParams.has('page') || !searchParams.has('limit')) {
      const params = new URLSearchParams(searchParams);
      params.set('page', String(page));
      params.set('limit', String(limit));
      setSearchParams(params, { replace: true });
    }
  }, [searchParams, page, limit, setSearchParams]);

  function updatePage(newPage) {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(Math.max(0, newPage)));
    params.set('limit', String(limit));
    setSearchParams(params);
  }

  function handleFilterChange(newFilterTerm) {
    dispatch({
      type: TODO_ACTIONS.SET_FILTER,
      payload: newFilterTerm,
    });
    updatePage(0);
  }

  // Fetch todos from the server using URL pagination.
  useEffect(function () {
    async function fetchTodos() {
      dispatch({ type: TODO_ACTIONS.FETCH_START });

      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy: sortBy,
        sortDirection: sortDirection,
      });

      if (debouncedFilterTerm) {
        params.set('find', debouncedFilterTerm);
      }

      try {
        const response = await fetch(`/api/tasks?${params.toString()}`, {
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

        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: data.tasks || [],
        });
      } catch (error) {
        const isFilterError =
          Boolean(debouncedFilterTerm) ||
          sortBy !== 'createdAt' ||
          sortDirection !== 'desc';

        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: {
            message: isFilterError
              ? `Error filtering/sorting todos: ${error.message}`
              : `Error fetching todos: ${error.message}`,
            isFilterError: isFilterError,
          },
        });
      }
    }

    if (token) {
      fetchTodos();
    }
  }, [token, page, limit, sortBy, sortDirection, debouncedFilterTerm]);

  async function addTodo(todoTitle) {
    const newTodo = {
      id: Date.now(),
      title: todoTitle,
      isCompleted: false,
    };

    dispatch({
      type: TODO_ACTIONS.ADD_TODO_START,
      payload: { newTodo },
    });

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

      dispatch({
        type: TODO_ACTIONS.ADD_TODO_SUCCESS,
        payload: {
          tempId: newTodo.id,
          savedTodo: data.task || data.todo || data,
        },
      });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        payload: {
          tempId: newTodo.id,
          message: error.message,
        },
      });
    }
  }

  async function completeTodo(id) {
    const originalTodo = todoList.find(function (todo) {
      return todo.id === id;
    });

    if (!originalTodo) return;

    dispatch({
      type: TODO_ACTIONS.COMPLETE_TODO_START,
      payload: { id },
    });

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

      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS,
      });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
        payload: {
          id,
          originalTodo,
          message: error.message,
        },
      });
    }
  }

  async function updateTodo(editedTodo) {
    const originalTodo = todoList.find(function (todo) {
      return todo.id === editedTodo.id;
    });

    if (!originalTodo) return;

    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_START,
      payload: { editedTodo },
    });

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

      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
      });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        payload: {
          id: editedTodo.id,
          originalTodo,
          message: error.message,
        },
      });
    }
  }

  function handleSortByChange(newSortBy) {
    dispatch({
      type: TODO_ACTIONS.SET_SORT,
      payload: {
        sortBy: newSortBy,
        sortDirection,
      },
    });

    updatePage(0);
  }

  function handleSortDirectionChange(newSortDirection) {
    dispatch({
      type: TODO_ACTIONS.SET_SORT,
      payload: {
        sortBy,
        sortDirection: newSortDirection,
      },
    });

    updatePage(0);
  }

  function handleResetFilters() {
    dispatch({ type: TODO_ACTIONS.RESET_FILTERS });
    setSearchParams({
      page: '0',
      limit: String(limit),
    });
  }

  return (
    <section className={styles.todosPage}>
      <h2>My Todos</h2>

      {error && (
        <div>
          <p role="alert">{error}</p>
          <button
            type="button"
            onClick={function () {
              dispatch({ type: TODO_ACTIONS.CLEAR_ERROR });
            }}
          >
            Clear Error
          </button>
        </div>
      )}

      {filterError && (
        <div>
          <p role="alert">{filterError}</p>

          <button
            type="button"
            onClick={function () {
              dispatch({ type: TODO_ACTIONS.CLEAR_FILTER_ERROR });
            }}
          >
            Clear Filter Error
          </button>

          <button type="button" onClick={handleResetFilters}>
            Reset Filters
          </button>
        </div>
      )}

      <SortBy
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortByChange={handleSortByChange}
        onSortDirectionChange={handleSortDirectionChange}
      />

      <FilterInput
        filterTerm={filterTerm}
        onFilterChange={handleFilterChange}
      />

      <StatusFilter />

      {isTodoListLoading ? (
        <p>Loading todos...</p>
      ) : (
        <TodoList
          todoList={todoList}
          dataVersion={dataVersion}
          statusFilter={statusFilter}
          onCompleteTodo={completeTodo}
          onUpdateTodo={updateTodo}
        />
      )}

      <TodoForm onAddTodo={addTodo} />

      <div className={styles.pagination}>
        <button
          type="button"
          onClick={function () {
            updatePage(page - 1);
          }}
          disabled={page === 0}
        >
          Previous
        </button>

        <span> Page {page + 1} </span>

        <button
          type="button"
          onClick={function () {
            updatePage(page + 1);
          }}
        >
          Next
        </button>
      </div>
    </section>
  );
}

export default TodosPage;
