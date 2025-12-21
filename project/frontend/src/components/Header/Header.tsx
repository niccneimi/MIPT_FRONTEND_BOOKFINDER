import { Link, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { logout } from '../../store/slices/authSlice';
import styles from './Header.module.css';

export const Header = () => {
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          BookFinder
        </Link>
        <nav className={styles.nav}>
          <Link to="/" className={styles.navLink}>
            Поиск
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/reading-list" className={styles.navLink}>
                Мой список
              </Link>
              <span className={styles.userName}>{user?.name}</span>
              <button onClick={handleLogout} className={styles.logoutBtn}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={styles.navLink}>
                Войти
              </Link>
              <Link to="/register" className={styles.registerBtn}>
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};



