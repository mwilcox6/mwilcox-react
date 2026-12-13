
import { useReducer, useEffect, useMemo } from 'react';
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

const ITEMS_PER_PAGE = 5;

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
  const currentPage = Math.max(
    0,
    Number(searchParams.get('page') || 0)
  );

  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  function handleFilterChange(newFilterTerm) {
    dispatch({
      type: TODO_ACTIONS.SET_FILTER,
      payload: newFilterTerm,
    });

    updatePage(0);
  }

  function updatePage(newPage) {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(newPage));
    setSearchParams(params);
  }

  useEffect(function () {
    async function fetchTodos() {
      dispatch({ type: TODO_ACTIONS.FETCH_START });

      const paramsObject = {
        sortBy: sortBy,
        sortDirection: sortDirection,
        limit: 100,
        page: 0,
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

        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: data.tasks || [],
        });
      } catch (error) {
        const isFilterError =
          debouncedFilterTerm ||
          sortBy !== 'createdAt' ||
          sortDirection !== 'desc';

        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: {
            message: isFilterError
              ? `Error filtering/sorting todos: ${error.message}`
              : `Error fetching todos: ${error.message}`,
            isFilterError: Boolean(isFilterError),
          },
        });
      }
    }

    if (token) {
      fetchTodos();
    }
  }, [token, sortBy, sortDirection, debouncedFilterTerm]);

  async function addTodo(todoTitle) {
    const newTodo = {
      id: Date.now(),
      title: todoTitle,
      isCompleted: false,
    };

    dispatch({
      type: TODO_ACTIONS.ADD_TODO_START,
      payload: { newTodo: newTodo },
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
      payload: { id: id },
    });

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
        credentials: 'include',
        body: JSON.stringify({ isCompleted: true }),
      });

      if (!response.ok) {
        throw new Error('Failed to complete todo.');
      }

      dispatch({ type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
        payload: {
          id: id,
          originalTodo: originalTodo,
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
      payload: { editedTodo: editedTodo },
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

      dispatch({ type: TODO_ACTIONS.UPDATE_TODO_SUCCESS });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        payload: {
          id: editedTodo.id,
          originalTodo: originalTodo,
          message: error.message,
        },
      });
    }
  }

  const filteredTodos = useMemo(function () {
    return todoList.filter(function (todo) {
      if (statusFilter === 'active') {
        return !todo.isCompleted;
      }

      if (statusFilter === 'completed') {
        return todo.isCompleted;
      }

      return true;
    });
  }, [todoList, statusFilter]);

  const totalPages = Math.ceil(filteredTodos.length / ITEMS_PER_PAGE);

  const safePage = totalPages === 0
    ? 0
    : Math.min(currentPage, totalPages - 1);

  const paginatedTodos = filteredTodos.slice(
    safePage * ITEMS_PER_PAGE,
    (safePage + 1) * ITEMS_PER_PAGE
  );

  useEffect(function () {
    if (currentPage !== safePage) {
      updatePage(safePage);
    }
  }, [currentPage, safePage]);

  return (
    <section>
      <h2>My Todos</h2>

      {error && (
        <div>
          <p>{error}</p>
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
          <p>{filterError}</p>
          <button
            type="button"
            onClick={function () {
              dispatch({ type: TODO_ACTIONS.CLEAR_FILTER_ERROR });
            }}
          >
            Clear Filter Error
          </button>
          <button
            type="button"
            onClick={function () {
              dispatch({ type: TODO_ACTIONS.RESET_FILTERS });
              setSearchParams({});
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      <SortBy
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortByChange={function (newSortBy) {
          dispatch({
            type: TODO_ACTIONS.SET_SORT,
            payload: {
              sortBy: newSortBy,
              sortDirection: sortDirection,
            },
          });
          updatePage(0);
        }}
        onSortDirectionChange={function (newSortDirection) {
          dispatch({
            type: TODO_ACTIONS.SET_SORT,
            payload: {
              sortBy: sortBy,
              sortDirection: newSortDirection,
            },
          });
          updatePage(0);
        }}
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
          todoList={paginatedTodos}
          dataVersion={dataVersion}
          statusFilter={statusFilter}
          onCompleteTodo={completeTodo}
          onUpdateTodo={updateTodo}
        />
      )}

      <TodoForm onAddTodo={addTodo} />

      <div>
        <button
          type="button"
          onClick={function () {
            updatePage(Math.max(0, safePage - 1));
          }}
          disabled={safePage === 0}
        >
          Previous
        </button>

        <span>
          {' '}Page {totalPages === 0 ? 0 : safePage + 1} of {totalPages}{' '}
        </span>

        <button
          type="button"
          onClick={function () {
            updatePage(Math.min(totalPages - 1, safePage + 1));
          }}
          disabled={totalPages === 0 || safePage >= totalPages - 1}
        >
          Next
        </button>
      </div>
    </section>
  );
}

export default TodosPage;
