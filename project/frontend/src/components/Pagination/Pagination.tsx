import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { setPage, searchBooks, semanticSearch } from '../../store/slices/booksSlice';
import styles from './Pagination.module.css';

export const Pagination = () => {
  const dispatch = useAppDispatch();
  const { searchResults, semanticResults, searchQuery, searchType, loading } = useAppSelector(
    (state) => state.books
  );

  const results = searchType === 'semantic' ? semanticResults : searchResults;

  if (!results || results.total === 0) {
    return null;
  }

  const totalPages = Math.ceil(results.total / results.limit);
  const currentPage = results.page;

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || loading) return;

    dispatch(setPage(newPage));

    if (searchType === 'semantic') {
      dispatch(semanticSearch({ query: searchQuery, page: newPage, limit: 20 }));
    } else {
      dispatch(searchBooks({ query: searchQuery, page: newPage, limit: 20, sort: 'relevance' }));
    }
  };

  return (
    <div className={styles.container}>
      <button
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1 || loading}
        className={styles.button}
      >
        ← Назад
      </button>
      <span className={styles.info}>
        Страница {currentPage} из {totalPages}
      </span>
      <button
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages || loading}
        className={styles.button}
      >
        Вперед →
      </button>
    </div>
  );
};



