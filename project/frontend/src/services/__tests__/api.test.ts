import * as api from '../api';
import { Book, AuthResponse } from '../../types';

// Мокируем fetch
global.fetch = jest.fn();

describe('API service', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
    localStorage.clear();
  });

  describe('searchBooks', () => {
    it('должен выполнить поиск книг', async () => {
      const mockResponse: { books: Book[]; total: number; page: number; limit: number } = {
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

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await api.searchBooks('тест', 1, 20, 'relevance');
      expect(result).toEqual(mockResponse);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/books/search'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
      const callUrl = (fetch as jest.Mock).mock.calls[0][0];
      expect(callUrl).toContain('q=');
      expect(callUrl).toContain('page=1');
      expect(callUrl).toContain('limit=20');
      expect(callUrl).toContain('sort=relevance');
    });

    it('должен выбросить ошибку при неудачном запросе', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Ошибка поиска' }),
      });

      await expect(api.searchBooks('тест')).rejects.toThrow('Ошибка поиска');
    });
  });

  describe('login', () => {
    it('должен выполнить вход', async () => {
      const mockResponse: AuthResponse = {
        token: 'token123',
        user: {
          id: 1,
          email: 'test@test.com',
          name: 'Test',
        },
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await api.login('test@test.com', 'password');
      expect(result).toEqual(mockResponse);
    });
  });
});

