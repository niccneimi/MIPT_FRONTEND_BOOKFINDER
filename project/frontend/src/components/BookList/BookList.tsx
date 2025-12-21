import { useAppSelector } from '../../hooks/redux';
import { BookCard } from '../BookCard/BookCard';
import styles from './BookList.module.css';

export const BookList = () => {
  const { books, loading, error, searchResults, semanticResults } = useAppSelector((state) => state.books);

  if (loading) {
    return (
      <div className={styles.container} data-testid="book-list-loading">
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

  if (books.length === 0 && (searchResults || semanticResults)) {
    return (
      <div className={styles.container} data-testid="book-list-empty">
        <div className={styles.empty}>Книги не найдены</div>
      </div>
    );
  }

  if (books.length === 0) {
    return null;
  }

  return (
    <div className={styles.container} data-testid="book-list">
      <div className={styles.grid}>
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
};



