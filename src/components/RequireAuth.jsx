
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(function () {
    if (!isAuthenticated) {
      setIsRedirecting(true);

      navigate('/login', {
        state: { from: location },
        replace: true,
      });
    } else {
      setIsRedirecting(false);
    }
  }, [isAuthenticated, location, navigate]);

  if (!isAuthenticated || isRedirecting) {
    return <p>Redirecting to login...</p>;
  }

  return children;
}

export default RequireAuth;
