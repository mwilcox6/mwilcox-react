
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';

function Logoff() {
  const { logout } = useAuth();
  const [isLoggingOff, setIsLoggingOff] = useState(false);

  async function handleLogout() {
    setIsLoggingOff(true);

    const result = await logout();

    if (!result.success) {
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