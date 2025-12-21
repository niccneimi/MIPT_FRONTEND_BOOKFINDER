import express from 'express';
import { db, ReadingListItem, Book } from '../database.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

router.get('/:userId/reading-list', authenticate, async (req: AuthRequest, res) => {
  try {
    const { userId } = req.params;

    if (parseInt(userId, 10) !== req.userId) {
      return res.status(403).json({ error: 'Доступ запрещен' });
    }

    const items = await db.all<ReadingListItem & Book>(
      `SELECT rl.*, b.* 
       FROM reading_list rl 
       JOIN books b ON rl.book_id = b.id 
       WHERE rl.user_id = ? 
       ORDER BY rl.added_at DESC`,
      [userId]
    );

    const books = items.map((item) => ({
      id: item.book_id,
      title: item.title,
      author: item.author,
      isbn: item.isbn,
      cover: item.cover,
      added_at: item.added_at,
    }));

    res.json({ books });
  } catch (error) {
    console.error('Ошибка получения списка для чтения:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.post('/:userId/reading-list', authenticate, async (req: AuthRequest, res) => {
  try {
    const { userId } = req.params;
    const { book_id } = req.body;

    if (parseInt(userId, 10) !== req.userId) {
      return res.status(403).json({ error: 'Доступ запрещен' });
    }

    if (!book_id) {
      return res.status(400).json({ error: 'book_id обязателен' });
    }

    const book = await db.get<Book>('SELECT * FROM books WHERE id = ?', [book_id]);
    if (!book) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }

    const existing = await db.get<ReadingListItem>(
      'SELECT * FROM reading_list WHERE user_id = ? AND book_id = ?',
      [userId, book_id]
    );

    if (existing) {
      return res.status(400).json({ error: 'Книга уже в списке для чтения' });
    }

    await db.run(
      'INSERT INTO reading_list (user_id, book_id) VALUES (?, ?)',
      [userId, book_id]
    );

    res.json({ success: true, message: 'Книга добавлена в список для чтения' });
  } catch (error) {
    console.error('Ошибка добавления в список для чтения:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.delete('/:userId/reading-list/:bookId', authenticate, async (req: AuthRequest, res) => {
  try {
    const { userId, bookId } = req.params;

    if (parseInt(userId, 10) !== req.userId) {
      return res.status(403).json({ error: 'Доступ запрещен' });
    }

    const result = await db.run(
      'DELETE FROM reading_list WHERE user_id = ? AND book_id = ?',
      [userId, bookId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Книга не найдена в списке для чтения' });
    }

    res.json({ success: true, message: 'Книга удалена из списка для чтения' });
  } catch (error) {
    console.error('Ошибка удаления из списка для чтения:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

export default router;



