import booksReducer, { setSearchQuery, setSearchType, setSortBy, setPage, clearSearch } from '../booksSlice';
import { searchBooks } from '../booksSlice';
import { Book } from '../../../types';

const initialState = {
  books: [],
  currentBook: null,
  searchResults: null,
  semanticResults: null,
  loading: false,
  error: null,
  searchQuery: '',
  searchType: 'regular' as const,
  sortBy: 'relevance' as const,
  page: 1,
  limit: 20,
};

describe('booksSlice', () => {
  it('должен установить поисковый запрос', () => {
    const action = setSearchQuery('гарри поттер');
    const state = booksReducer(initialState, action);
    expect(state.searchQuery).toBe('гарри поттер');
  });

  it('должен изменить тип поиска', () => {
    const action = setSearchType('semantic');
    const state = booksReducer(initialState, action);
    expect(state.searchType).toBe('semantic');
  });

  it('должен изменить сортировку', () => {
    const action = setSortBy('date');
    const state = booksReducer(initialState, action);
    expect(state.sortBy).toBe('date');
  });

  it('должен установить страницу', () => {
    const action = setPage(2);
    const state = booksReducer(initialState, action);
    expect(state.page).toBe(2);
  });

  it('должен очистить поиск', () => {
    const stateWithResults = {
      ...initialState,
      searchQuery: 'тест',
      searchResults: {
        books: [],
        total: 0,
        page: 1,
        limit: 20,
      },
      page: 2,
    };
    const action = clearSearch();
    const state = booksReducer(stateWithResults, action);
    expect(state.searchQuery).toBe('');
    expect(state.searchResults).toBeNull();
    expect(state.page).toBe(1);
  });

  it('должен обработать успешный поиск книг', () => {
    const mockResponse = {
      books: [
        {
          id: 1,
          title: 'Тест',
          author: 'Автор',
        } as Book,
      ],
      total: 1,
      page: 1,
      limit: 20,
    };

    const action = searchBooks.fulfilled(mockResponse, 'requestId', {
      query: 'тест',
      page: 1,
      limit: 20,
      sort: 'relevance',
    });

    const state = booksReducer(initialState, action);
    expect(state.loading).toBe(false);
    expect(state.books).toEqual(mockResponse.books);
    expect(state.searchResults).toEqual(mockResponse);
  });

  it('должен обработать ошибку поиска', () => {
    const action = searchBooks.rejected(
      { message: 'Ошибка поиска' } as any,
      'requestId',
      { query: 'тест', page: 1, limit: 20, sort: 'relevance' }
    );

    const state = booksReducer(initialState, action);
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Ошибка поиска');
  });
});

