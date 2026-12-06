
import { useAuth } from '../contexts/AuthContext.jsx';
import Logoff from '../features/Logoff.jsx';

function Header() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <h1>Todo Do List Application</h1>

      {isAuthenticated && <Logoff />}
    </div>
  );
}

export default Header;
