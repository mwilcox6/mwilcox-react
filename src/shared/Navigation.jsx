
import { NavLink } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import styles from './Navigation.module.css';

function Navigation() {
  const { isAuthenticated } = useAuth();

  function getLinkClassName({ isActive }) {
    return isActive ? `${styles.link} ${styles.active}` : styles.link;
  }

  return (
    <nav className={styles.navigation}>
      <ul className={styles.list}>
        <li>
          <NavLink to="/about" className={getLinkClassName}>
            About
          </NavLink>
        </li>

        {isAuthenticated ? (
          <>
            <li>
              <NavLink to="/todos" className={getLinkClassName}>
                Todos
              </NavLink>
            </li>
            <li>
              <NavLink to="/profile" className={getLinkClassName}>
                Profile
              </NavLink>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/login" className={getLinkClassName}>
              Login
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navigation;
