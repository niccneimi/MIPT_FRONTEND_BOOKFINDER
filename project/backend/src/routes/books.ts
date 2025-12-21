import express from 'express';
import { db, Book } from '../database.js';
import { perplexityService } from '../services/perplexity.js';

const router = express.Router();

router.get('/search', async (req, res) => {
  try {
    const { q, page = '1', limit = '20', sort = 'relevance' } = req.query;

    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: 'Параметр q обязателен' });
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    let sql = `
      SELECT * FROM books 
      WHERE title LIKE ? OR author LIKE ? OR isbn LIKE ?
    `;
    const searchTerm = `%${q}%`;
    const params: any[] = [searchTerm, searchTerm, searchTerm];

    let orderBy = 'ORDER BY id';
    if (sort === 'date') {
      orderBy = 'ORDER BY published_year DESC, id';
    } else if (sort === 'title') {
      orderBy = 'ORDER BY title ASC';
    } else if (sort === 'relevance') {
      orderBy = `
        ORDER BY 
          CASE WHEN title LIKE ? THEN 1 ELSE 2 END,
          title ASC
      `;
      params.push(q + '%');
    }

    const countResult = await db.get<{ count: number }>(
      `SELECT COUNT(*) as count FROM books WHERE title LIKE ? OR author LIKE ? OR isbn LIKE ?`,
      [searchTerm, searchTerm, searchTerm]
    );
    const total = countResult?.count || 0;

    sql += ` ${orderBy} LIMIT ? OFFSET ?`;
    params.push(limitNum, offset);

    const books = await db.all<Book>(sql, params);

    res.json({
      books,
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (error) {
    console.error('Ошибка поиска книг:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const book = await db.get<Book>('SELECT * FROM books WHERE id = ?', [id]);

    if (!book) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }

    res.json(book);
  } catch (error) {
    console.error('Ошибка получения книги:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.get('/isbn/:isbn', async (req, res) => {
  try {
    const { isbn } = req.params;
    const book = await db.get<Book>('SELECT * FROM books WHERE isbn = ?', [isbn]);

    if (!book) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }

    res.json(book);
  } catch (error) {
    console.error('Ошибка поиска по ISBN:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.post('/semantic-search', async (req, res) => {
  try {
    const { query, page = 1, limit = 20 } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Параметр query обязателен' });
    }

    const analysis = await perplexityService.analyzeQuery(query);

    const searchTerms = [
      ...analysis.extracted_themes,
      ...analysis.keywords,
      ...analysis.genre_hints,
    ];

    const individualWords: string[] = [];
    searchTerms.forEach((term) => {
      const words = term.toLowerCase().split(/\s+/).filter(w => w.length > 2);
      individualWords.push(...words);
    });

    const allSearchTerms = [...new Set([...searchTerms, ...individualWords])];

    const conditions = allSearchTerms.map(() => '(LOWER(description) LIKE ? OR LOWER(categories) LIKE ? OR LOWER(title) LIKE ? OR LOWER(author) LIKE ?)').join(' OR ');
    const params: any[] = [];
    allSearchTerms.forEach((term) => {
      const searchTerm = `%${term.toLowerCase()}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    });

    const pageNum = typeof page === 'number' ? page : parseInt(page, 10);
    const limitNum = typeof limit === 'number' ? limit : parseInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;

    let countResult = await db.get<{ count: number }>(
      `SELECT COUNT(*) as count FROM books WHERE ${conditions}`,
      params
    );
    let total = countResult?.count || 0;

    let books = await db.all<Book>(
      `SELECT * FROM books WHERE ${conditions} ORDER BY rating DESC, id LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    if (books.length === 0 && allSearchTerms.length > 0) {
      
      const importantTerms = analysis.keywords.slice(0, 5).concat(
        analysis.extracted_themes.slice(0, 3)
      ).map(t => t.toLowerCase());

      if (importantTerms.length > 0) {
        const fallbackConditions = importantTerms.map(() => '(LOWER(description) LIKE ? OR LOWER(categories) LIKE ? OR LOWER(title) LIKE ?)').join(' OR ');
        const fallbackParams: any[] = [];
        importantTerms.forEach((term) => {
          const searchTerm = `%${term}%`;
          fallbackParams.push(searchTerm, searchTerm, searchTerm);
        });

        countResult = await db.get<{ count: number }>(
          `SELECT COUNT(*) as count FROM books WHERE ${fallbackConditions}`,
          fallbackParams
        );
        total = countResult?.count || 0;

        books = await db.all<Book>(
          `SELECT * FROM books WHERE ${fallbackConditions} ORDER BY rating DESC, id LIMIT ? OFFSET ?`,
          [...fallbackParams, limitNum, offset]
        );
      }

      if (books.length === 0) {
        countResult = await db.get<{ count: number }>(
          'SELECT COUNT(*) as count FROM books'
        );
        total = countResult?.count || 0;

        books = await db.all<Book>(
          'SELECT * FROM books ORDER BY rating DESC, id LIMIT ? OFFSET ?',
          [limitNum, offset]
        );
      }
    }

    const booksWithMatch = books.map((book) => {
      const matchReasons: string[] = [];
      let matchScore = 0;
      
      const bookText = `${book.title} ${book.author} ${book.description || ''} ${book.categories || ''}`.toLowerCase();
      const bookTitleLower = book.title?.toLowerCase() || '';
      const bookAuthorLower = book.author?.toLowerCase() || '';
      const bookDescription = (book.description || '').toLowerCase();
      const bookCategories = (book.categories || '').toLowerCase();

      const authorMatches = analysis.keywords.filter(kw => 
        bookAuthorLower.includes(kw.toLowerCase()) || kw.toLowerCase().includes(bookAuthorLower)
      );
      if (authorMatches.length > 0) {
        matchReasons.push(`Написана автором "${authorMatches[0]}"`);
        matchScore += 3;
      }

      const titleMatches = analysis.keywords.filter(kw => 
        bookTitleLower.includes(kw.toLowerCase()) && kw.length > 3
      );
      if (titleMatches.length > 0) {
        matchReasons.push(`Название содержит "${titleMatches[0]}"`);
        matchScore += 2.5;
      }
      
      analysis.extracted_themes.forEach((theme) => {
        const themeLower = theme.toLowerCase();
        const themeWords = themeLower.split(/\s+/).filter(w => w.length > 2);
        
        if (bookDescription.includes(themeLower) || bookCategories.includes(themeLower)) {
          matchReasons.push(`Раскрывает тему "${theme}"`);
          matchScore += 2.5;
        } else if (bookTitleLower.includes(themeLower)) {
          matchReasons.push(`Название отражает тему "${theme}"`);
          matchScore += 2;
        } else if (themeWords.length >= 2) {
          const matchedWords = themeWords.filter(word => 
            bookText.includes(word)
          );
          if (matchedWords.length >= Math.min(2, themeWords.length)) {
            matchReasons.push(`Связана с темой "${theme}"`);
            matchScore += 1.5;
          }
        }
      });

      analysis.keywords.forEach((keyword) => {
        const keywordLower = keyword.toLowerCase();
        if (keywordLower.length > 3) {
          if (bookDescription.includes(keywordLower)) {
            matchScore += 1;
          } else if (bookCategories.includes(keywordLower)) {
            matchScore += 0.8;
          } else if (bookTitleLower.includes(keywordLower)) {
            matchScore += 1.2;
          }
        }
      });

      analysis.genre_hints.forEach((genre) => {
        const genreLower = genre.toLowerCase();
        if (bookCategories.includes(genreLower)) {
          matchReasons.push(`Жанр: ${genre}`);
          matchScore += 2;
        } else {
          const genreWords = genreLower.split(/[\/,\s]+/).filter(w => w.length > 3);
          const matchedGenreWords = genreWords.filter(word => 
            bookCategories.includes(word)
          );
          if (matchedGenreWords.length > 0) {
            matchReasons.push(`Связана с жанром "${genre}"`);
            matchScore += 1.2;
          }
        }
      });

      if (analysis.mood && analysis.mood !== 'нейтральное') {
        const moodKeywords: Record<string, string[]> = {
          'романтическое': ['любовь', 'романтика', 'чувства', 'отношения', 'страсть'],
          'приключенческое': ['приключения', 'путешествие', 'экспедиция', 'исследование', 'поиск'],
          'драматическое': ['драма', 'конфликт', 'трагедия', 'страдание', 'борьба'],
          'философское': ['философия', 'смысл', 'жизнь', 'судьба', 'размышление'],
          'комедийное': ['юмор', 'комедия', 'смех', 'веселье', 'шутка'],
          'мистическое': ['мистика', 'тайна', 'загадка', 'сверхъестественное', 'магия'],
        };
        
        const moodWords = moodKeywords[analysis.mood] || [analysis.mood];
        const matchedMood = moodWords.some(word => 
          bookText.includes(word)
        );
        if (matchedMood) {
          matchReasons.push(`Настроение: ${analysis.mood}`);
          matchScore += 1;
        }
      }

      let matchReason: string;
      if (matchReasons.length === 0) {
        const keywordMatches = analysis.keywords.filter(kw => 
          kw.length > 3 && bookText.includes(kw.toLowerCase())
        );
        if (keywordMatches.length > 0) {
          matchReason = `Содержит ключевые слова из вашего запроса`;
          matchScore += 0.5;
        } else {
          matchReason = 'Может быть интересна по теме';
        }
      } else {
        matchReason = matchReasons.join('. ');
      }

      let relevanceScore = Math.min(0.2 + (matchScore * 0.08), 0.98);
      if (matchReasons.length === 0 && matchScore < 1) {
        relevanceScore = 0.2;
      }

      return {
        ...book,
        match_reason: matchReason,
        relevance_score: relevanceScore,
      };
    });

    booksWithMatch.sort((a, b) => (b.relevance_score || 0) - (a.relevance_score || 0));

    res.json({
      books: booksWithMatch,
      total,
      page: pageNum,
      limit: limitNum,
      llm_analysis: analysis,
    });
  } catch (error) {
    console.error('Ошибка семантического поиска:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      title,
      author,
      isbn,
      cover,
      description,
      published_year,
      pages,
      publisher,
      categories,
      rating,
      language = 'ru',
    } = req.body;

    if (!title || !author) {
      return res.status(400).json({ error: 'Название и автор обязательны' });
    }

    const result = await db.run(
      `INSERT INTO books (title, author, isbn, cover, description, published_year, pages, publisher, categories, rating, language)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, author, isbn || null, cover || null, description || null, published_year || null, pages || null, publisher || null, categories || null, rating || null, language]
    );

    const book = await db.get<Book>('SELECT * FROM books WHERE id = ?', [result.lastID]);

    res.status(201).json(book);
  } catch (error) {
    console.error('Ошибка создания книги:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      author,
      isbn,
      cover,
      description,
      published_year,
      pages,
      publisher,
      categories,
      rating,
      language,
    } = req.body;

    const existingBook = await db.get<Book>('SELECT * FROM books WHERE id = ?', [id]);
    if (!existingBook) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }

    await db.run(
      `UPDATE books 
       SET title = ?, author = ?, isbn = ?, cover = ?, description = ?, published_year = ?, 
           pages = ?, publisher = ?, categories = ?, rating = ?, language = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title ?? existingBook.title,
        author ?? existingBook.author,
        isbn ?? existingBook.isbn,
        cover ?? existingBook.cover,
        description ?? existingBook.description,
        published_year ?? existingBook.published_year,
        pages ?? existingBook.pages,
        publisher ?? existingBook.publisher,
        categories ?? existingBook.categories,
        rating ?? existingBook.rating,
        language ?? existingBook.language,
        id,
      ]
    );

    const book = await db.get<Book>('SELECT * FROM books WHERE id = ?', [id]);
    res.json(book);
  } catch (error) {
    console.error('Ошибка обновления книги:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const book = await db.get<Book>('SELECT * FROM books WHERE id = ?', [id]);
    if (!book) {
      return res.status(404).json({ error: 'Книга не найдена' });
    }

    await db.run('DELETE FROM books WHERE id = ?', [id]);

    res.json({ success: true, message: 'Книга удалена' });
  } catch (error) {
    console.error('Ошибка удаления книги:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

export default router;

