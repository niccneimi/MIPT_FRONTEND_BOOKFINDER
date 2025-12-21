import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { getBookById, clearCurrentBook } from '../../store/slices/booksSlice';
import { addToReadingList } from '../../store/slices/readingListSlice';
import { addNotification } from '../../store/slices/notificationSlice';
import styles from './BookDetail.module.css';

export const BookDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { currentBook, loading, error } = useAppSelector((state) => state.books);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { books: readingListBooks } = useAppSelector((state) => state.readingList);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(getBookById(parseInt(id, 10)));
      setImageError(false);
    }

    return () => {
      dispatch(clearCurrentBook());
    };
  }, [id, dispatch]);

  const handleAddToReadingList = async () => {
    if (!isAuthenticated || !user || !currentBook) return;

    try {
      await dispatch(addToReadingList({ userId: user.id, bookId: currentBook.id })).unwrap();
      dispatch(addNotification({
        message: 'Книга добавлена в список для чтения',
        type: 'success',
      }));
    } catch (error: any) {
      const errorMessage = typeof error === 'string' ? error : error?.message || 'Ошибка добавления книги';
      dispatch(addNotification({
        message: errorMessage,
        type: 'error',
      }));
    }
  };

  const isInReadingList = currentBook ? readingListBooks.some((book) => book.id === currentBook.id) : false;

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Загрузка...</div>
      </div>
    );
  }

  if (error || !currentBook) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>{error || 'Книга не найдена'}</div>
        <button onClick={() => navigate('/')} className={styles.backButton}>
          Вернуться на главную
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <button onClick={() => navigate(-1)} className={styles.backButton}>
        ← Назад
      </button>
      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.cover}>
            {currentBook.cover && !imageError ? (
              <img 
                src={currentBook.cover} 
                alt={currentBook.title}
                onError={() => setImageError(true)}
              />
            ) : (
              <div className={styles.coverPlaceholder}>📖</div>
            )}
          </div>
          <div className={styles.info}>
            <h1 className={styles.title}>{currentBook.title}</h1>
            <p className={styles.author}>{currentBook.author}</p>
            <div className={styles.meta}>
              {currentBook.published_year && (
                <p>
                  <strong>Год:</strong> {currentBook.published_year}
                </p>
              )}
              {currentBook.pages && (
                <p>
                  <strong>Страниц:</strong> {currentBook.pages}
                </p>
              )}
              {currentBook.publisher && (
                <p>
                  <strong>Издатель:</strong> {currentBook.publisher}
                </p>
              )}
              {currentBook.categories && (
                <p>
                  <strong>Категории:</strong> {currentBook.categories}
                </p>
              )}
              {currentBook.rating && (
                <p>
                  <strong>Рейтинг:</strong> {currentBook.rating}/5
                </p>
              )}
            </div>
            {isAuthenticated && (
              <button
                onClick={handleAddToReadingList}
                disabled={isInReadingList}
                className={styles.addButton}
                data-testid="add-to-reading-list-button"
              >
                {isInReadingList ? 'Уже в списке' : '+ Добавить в список для чтения'}
              </button>
            )}
          </div>
        </div>
        {currentBook.description && (
          <div className={styles.description}>
            <h2>Описание</h2>
            <p>{currentBook.description}</p>
          </div>
        )}
      </div>
    </div>
  );
};



