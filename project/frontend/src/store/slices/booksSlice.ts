import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Book, BookSearchResponse, SemanticSearchResponse } from '../../types';
import * as api from '../../services/api';

interface BooksState {
  books: Book[];
  currentBook: Book | null;
  searchResults: BookSearchResponse | null;
  semanticResults: SemanticSearchResponse | null;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  searchType: 'regular' | 'semantic';
  sortBy: 'relevance' | 'date' | 'title';
  page: number;
  limit: number;
}

const initialState: BooksState = {
  books: [],
  currentBook: null,
  searchResults: null,
  semanticResults: null,
  loading: false,
  error: null,
  searchQuery: '',
  searchType: 'regular',
  sortBy: 'relevance',
  page: 1,
  limit: 20,
};

export const searchBooks = createAsyncThunk(
  'books/search',
  async ({ query, page, limit, sort }: { query: string; page: number; limit: number; sort: string }) => {
    const response = await api.searchBooks(query, page, limit, sort);
    return response;
  }
);

export const semanticSearch = createAsyncThunk(
  'books/semanticSearch',
  async ({ query, page, limit }: { query: string; page: number; limit: number }) => {
    const response = await api.semanticSearch(query, page, limit);
    return response;
  }
);

export const getBookById = createAsyncThunk('books/getById', async (id: number) => {
  const response = await api.getBookById(id);
  return response;
});

export const getBookByIsbn = createAsyncThunk('books/getByIsbn', async (isbn: string) => {
  const response = await api.getBookByIsbn(isbn);
  return response;
});

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSearchType: (state, action: PayloadAction<'regular' | 'semantic'>) => {
      state.searchType = action.payload;
    },
    setSortBy: (state, action: PayloadAction<'relevance' | 'date' | 'title'>) => {
      state.sortBy = action.payload;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    clearSearch: (state) => {
      state.searchResults = null;
      state.semanticResults = null;
      state.searchQuery = '';
      state.page = 1;
    },
    clearCurrentBook: (state) => {
      state.currentBook = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchBooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
        state.books = action.payload.books;
      })
      .addCase(searchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка поиска книг';
      })
      .addCase(semanticSearch.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(semanticSearch.fulfilled, (state, action) => {
        state.loading = false;
        state.semanticResults = action.payload;
        state.books = action.payload.books;
      })
      .addCase(semanticSearch.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка семантического поиска';
      })
      .addCase(getBookById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBookById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBook = action.payload;
      })
      .addCase(getBookById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка получения книги';
      })
      .addCase(getBookByIsbn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBookByIsbn.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBook = action.payload;
      })
      .addCase(getBookByIsbn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка получения книги';
      });
  },
});

export const { setSearchQuery, setSearchType, setSortBy, setPage, clearSearch, clearCurrentBook } = booksSlice.actions;
export default booksSlice.reducer;



