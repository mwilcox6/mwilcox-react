
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from 'react';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

export function AuthProvider({ children }) {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');

  const login = useCallback(async function (userEmail, password) {
    try {
      const options = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          password: password,
        }),
        credentials: 'include',
      };

      const response = await fetch('/api/users/logon', options);
      const data = await response.json();

      if (response.status === 200 && data.email && data.csrfToken) {
        setEmail(data.email);
        setToken(data.csrfToken);

        return { success: true };
      }

      return {
        success: false,
        error: `Authentication failed: ${data?.message}`,
      };
    } catch (error) {
      return {
        success: false,
        error: 'Network error during login',
      };
    }
  }, []);

  const logout = useCallback(async function () {
    if (!token) {
      setEmail('');
      setToken('');

      return { success: true };
    }

    try {
      const response = await fetch('/api/users/logoff', {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': token,
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Logout request failed.');
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    } finally {
      setEmail('');
      setToken('');
    }
  }, [token]);

  const value = useMemo(function () {
    return {
      email: email,
      token: token,
      isAuthenticated: !!token,
      login: login,
      logout: logout,
    };
  }, [email, token, login, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}