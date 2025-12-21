import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { fetchReadingList, removeFromReadingList } from '../../store/slices/readingListSlice';
import { addNotification } from '../../store/slices/notificationSlice';
import { ReadingListItem } from '../../types';
import styles from './ReadingList.module.css';

interface BookItemProps {
  book: ReadingListItem;
  onRemove: (bookId: number) => void;
}

const BookItem = ({ book, onRemove }: BookItemProps) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className={styles.item}>
      <Link to={`/book/${book.id}`} className={styles.bookLink}>
        <div className={styles.cover}>
          {book.cover && !imageError ? (
            <img 
              src={book.cover} 
              alt={book.title}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className={styles.coverPlaceholder}>📖</div>
          )}
        </div>
        <div className={styles.info}>
          <h3 className={styles.bookTitle}>{book.title}</h3>
          <p className={styles.bookAuthor}>{book.author}</p>
          <p className={styles.addedAt}>
            Добавлено: {new Date(book.added_at).toLocaleDateString('ru-RU')}
          </p>
        </div>
      </Link>
      <button
        onClick={() => onRemove(book.id)}
        className={styles.removeButton}
        aria-label="Удалить из списка"
      >
        ✕
      </button>
    </div>
  );
};

export const ReadingList = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { books, loading, error } = useAppSelector((state) => state.readingList);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }

    dispatch(fetchReadingList(user.id));
  }, [isAuthenticated, user, dispatch, navigate]);

  const handleRemove = async (bookId: number) => {
    if (!user) return;

    try {
      await dispatch(removeFromReadingList({ userId: user.id, bookId })).unwrap();
      dispatch(addNotification({
        message: 'Книга удалена из списка',
        type: 'success',
      }));
    } catch (error: any) {
      dispatch(addNotification({
        message: error || 'Ошибка удаления книги',
        type: 'error',
      }));
    }
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Загрузка...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>{error}</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Мой список для чтения</h1>
      {books.length === 0 ? (
        <div className={styles.empty}>
          <p>Ваш список для чтения пуст</p>
          <Link to="/" className={styles.link}>
            Найти книги
          </Link>
        </div>
      ) : (
        <>
          <p className={styles.count}>Всего книг: {books.length}</p>
          <div className={styles.list}>
            {books.map((book) => (
              <BookItem key={book.id} book={book} onRemove={handleRemove} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};



