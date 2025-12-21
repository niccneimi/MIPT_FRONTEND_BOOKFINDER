import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Book } from '../../types';
import styles from './BookCard.module.css';

interface BookCardProps {
  book: Book;
}

export const BookCard = ({ book }: BookCardProps) => {
  const [imageError, setImageError] = useState(false);

  return (
    <Link to={`/book/${book.id}`} className={styles.card} data-testid="book-card">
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
        <h3 className={styles.title}>{book.title}</h3>
        <p className={styles.author}>{book.author}</p>
        {book.published_year && (
          <p className={styles.year}>{book.published_year}</p>
        )}
        {book.match_reason && (
          <p className={styles.matchReason}>{book.match_reason}</p>
        )}
        {book.relevance_score && (
          <p className={styles.relevance}>
            Релевантность: {Math.round(book.relevance_score * 100)}%
          </p>
        )}
      </div>
    </Link>
  );
};



