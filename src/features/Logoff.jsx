
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useNavigate } from 'react-router';

function Logoff() {
  const { logout } = useAuth();
  const [isLoggingOff, setIsLoggingOff] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    setIsLoggingOff(true);

    const result = await logout();

    if (result.success) {
      navigate('/login', { replace: true });
    } else {
      window.alert(`Logout error: ${result.error}`);
    }

    setIsLoggingOff(false);
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOff}
    >
      {isLoggingOff ? 'Logging out...' : 'Log Out'}
    </button>
  );
}

export default Logoff;
