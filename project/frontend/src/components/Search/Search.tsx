import { useState, FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { setSearchQuery, setSearchType, setSortBy, setPage, searchBooks, semanticSearch } from '../../store/slices/booksSlice';
import styles from './Search.module.css';

export const Search = () => {
  const dispatch = useAppDispatch();
  const { searchQuery, searchType, sortBy, loading } = useAppSelector((state) => state.books);
  const [localQuery, setLocalQuery] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!localQuery.trim()) return;

    dispatch(setSearchQuery(localQuery));
    dispatch(setPage(1));

    if (searchType === 'semantic') {
      dispatch(semanticSearch({ query: localQuery, page: 1, limit: 20 }));
    } else {
      dispatch(searchBooks({ query: localQuery, page: 1, limit: 20, sort: sortBy }));
    }
  };

  const handleSearchTypeChange = (type: 'regular' | 'semantic') => {
    dispatch(setSearchType(type));
  };

  const handleSortChange = (sort: 'relevance' | 'date' | 'title') => {
    dispatch(setSortBy(sort));
    if (searchQuery && searchType === 'regular') {
      dispatch(searchBooks({ query: searchQuery, page: 1, limit: 20, sort }));
    }
  };

  return (
    <div className={styles.searchContainer}>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${searchType === 'regular' ? styles.tabActive : ''}`}
          onClick={() => handleSearchTypeChange('regular')}
        >
          Обычный поиск
        </button>
        <button
          className={`${styles.tab} ${searchType === 'semantic' ? styles.tabActive : ''}`}
          onClick={() => handleSearchTypeChange('semantic')}
        >
          Семантический поиск
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.searchForm}>
        <input
          type="text"
          className={styles.searchInput}
          data-testid="search-input"
          placeholder={
            searchType === 'semantic'
              ? "Опишите что хотите прочитать: 'хочу прочитать про путешествие во времени и любовь'..."
              : 'Поиск по названию, автору или ISBN...'
          }
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          disabled={loading}
        />
        <button type="submit" className={styles.searchButton} data-testid="search-button" disabled={loading}>
          {loading ? 'Поиск...' : searchType === 'semantic' ? 'Найти с помощью LLM' : 'Найти'}
        </button>
      </form>

      {searchType === 'regular' && (
        <div className={styles.sortContainer}>
          <label htmlFor="sort">Сортировка:</label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as 'relevance' | 'date' | 'title')}
            className={styles.sortSelect}
          >
            <option value="relevance">По релевантности</option>
            <option value="date">По дате публикации</option>
            <option value="title">По названию</option>
          </select>
        </div>
      )}
    </div>
  );
};

