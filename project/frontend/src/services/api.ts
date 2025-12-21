import { Book, BookSearchResponse, SemanticSearchResponse, AuthResponse, ReadingListItem } from '../types';

const getApiUrl = () => {
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof process !== 'undefined' && process.env?.VITE_API_URL) {
    return process.env.VITE_API_URL;
  }
  if (typeof window !== 'undefined' && (window as any).__VITE_API_URL__) {
    return (window as any).__VITE_API_URL__;
  }
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
    return '/api';
  }
  return 'http://localhost:5000/api';
};

const API_BASE_URL = getApiUrl();

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export const searchBooks = async (
  query: string,
  page: number = 1,
  limit: number = 20,
  sort: string = 'relevance'
): Promise<BookSearchResponse> => {
  const response = await fetch(
    `${API_BASE_URL}/books/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}&sort=${sort}`,
    {
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка поиска книг');
  }

  return response.json();
};

export const semanticSearch = async (
  query: string,
  page: number = 1,
  limit: number = 20
): Promise<SemanticSearchResponse> => {
  const response = await fetch(`${API_BASE_URL}/books/semantic-search`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ query, page, limit }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка семантического поиска');
  }

  return response.json();
};

export const getBookById = async (id: number): Promise<Book> => {
  const response = await fetch(`${API_BASE_URL}/books/${id}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка получения книги');
  }

  return response.json();
};

export const getBookByIsbn = async (isbn: string): Promise<Book> => {
  const response = await fetch(`${API_BASE_URL}/books/isbn/${encodeURIComponent(isbn)}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка получения книги');
  }

  return response.json();
};

export const register = async (email: string, password: string, name: string): Promise<AuthResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, name }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка регистрации');
  }

  return response.json();
};

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка входа');
  }

  return response.json();
};

export const getReadingList = async (userId: number): Promise<{ books: ReadingListItem[] }> => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/reading-list`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка получения списка для чтения');
  }

  return response.json();
};

export const addToReadingList = async (userId: number, bookId: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/reading-list`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ book_id: bookId }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка добавления в список');
  }
};

export const removeFromReadingList = async (userId: number, bookId: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/reading-list/${bookId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка удаления из списка');
  }
};



