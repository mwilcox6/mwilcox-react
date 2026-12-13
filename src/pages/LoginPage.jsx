
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useLocation, useNavigate } from 'react-router';
import formStyles from '../shared/Form.module.css';
import styles from './LoginPage.module.css';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingOn, setIsLoggingOn] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const redirectPath = location.state?.from?.pathname || '/todos';

  useEffect(function () {
    if (isAuthenticated) {
      navigate('/todos', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  function handleEmailChange(event) {
    setEmail(event.target.value);
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsLoggingOn(true);
    setAuthError('');

    try {
      const result = await login(email, password);

      if (result.success) {
        navigate(redirectPath, { replace: true });
      } else {
        setAuthError(result.error);
      }
    } catch {
      setAuthError('Unable to log in. Please try again.');
    } finally {
      setIsLoggingOn(false);
    }
  }

  if (isAuthenticated) {
    return <p>Redirecting...</p>;
  }

  return (
    <form
      className={`${formStyles.formCard} ${styles.loginForm}`}
      onSubmit={handleSubmit}
    >
      <h2>Log In</h2>

      {authError && <p role="alert">{authError}</p>}

      <div>
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={handleEmailChange}
          maxLength={254}
          required
        />
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={handlePasswordChange}
          maxLength={128}
          required
        />
      </div>

      <button type="submit" disabled={isLoggingOn}>
        {isLoggingOn ? 'Logging in...' : 'Log In'}
      </button>
    </form>
  );
}

export default LoginPage;