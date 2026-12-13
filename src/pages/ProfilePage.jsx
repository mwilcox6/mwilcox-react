
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';

function ProfilePage() {
  const { email, token } = useAuth();

  const [todos, setTodos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(function () {
    async function fetchTodos() {
      try {
        const response = await fetch('/api/tasks?page=0&limit=99', {
          headers: {
            'X-CSRF-TOKEN': token,
          },
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Unable to load profile statistics.');
        }

        const data = await response.json();
        setTodos(data.tasks || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    }

    if (token) {
      fetchTodos();
    }
  }, [token]);

  const totalTodos = todos.length;

  const completedTodos = todos.filter(function (todo) {
    return todo.isCompleted;
  }).length;

  const activeTodos = totalTodos - completedTodos;

  const completionPercentage = totalTodos > 0
    ? Math.round((completedTodos / totalTodos) * 100)
    : 0;

  if (isLoading) {
    return <p>Loading profile...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <section>
      <h2>My Profile</h2>

      <p>Email: {email}</p>

      <h3>Todo Statistics</h3>

      <p>Total Todos: {totalTodos}</p>
      <p>Completed Todos: {completedTodos}</p>
      <p>Active Todos: {activeTodos}</p>
      <p>Completion Percentage: {completionPercentage}%</p>
    </section>
  );
}

export default ProfilePage;
