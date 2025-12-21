import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '../data');
try {
  mkdirSync(dataDir, { recursive: true });
} catch (error: any) {
  console.error('Ошибка создания директории для базы данных:', error.message);
}

const dbPath = path.join(dataDir, 'books.db');

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  cover?: string;
  description?: string;
  published_year?: number;
  pages?: number;
  publisher?: string;
  categories?: string;
  rating?: number;
  language?: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  created_at: string;
}

export interface ReadingListItem {
  id: number;
  user_id: number;
  book_id: number;
  added_at: string;
}

class Database {
  private db: sqlite3.Database;
  private initialized: boolean = false;
  private initPromise: Promise<void>;

  constructor() {
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Ошибка подключения к базе данных:', err);
        return;
      }
    });

    this.db.on('error', (err) => {
      console.error('Ошибка базы данных:', err);
    });
    this.initPromise = this.init().catch((error) => {
      console.error('Ошибка при инициализации базы данных:', error);
      if (error instanceof Error) {
        console.error('Сообщение об ошибке:', error.message);
        if (error.stack) {
          console.error('Стек:', error.stack);
        }
      } else {
        console.error('Неизвестная ошибка:', String(error));
      }
      throw error;
    });
  }

  async waitForInit(): Promise<void> {
    await this.initPromise;
  }

  private async init() {
    if (this.initialized) {
      console.log('База данных уже инициализирована, пропускаем повторную инициализацию');
      return;
    }

    try {      
      await this.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          name TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await this.run(`
        CREATE TABLE IF NOT EXISTS books (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          author TEXT NOT NULL,
          isbn TEXT,
          cover TEXT,
          description TEXT,
          published_year INTEGER,
          pages INTEGER,
          publisher TEXT,
          categories TEXT,
          rating REAL,
          language TEXT DEFAULT 'ru',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await this.run(`
        CREATE TABLE IF NOT EXISTS reading_list (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          book_id INTEGER NOT NULL,
          added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(user_id, book_id),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
        )
      `);

      await this.run(`CREATE INDEX IF NOT EXISTS idx_books_title ON books(title)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_books_author ON books(author)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_books_isbn ON books(isbn)`);
      await this.run(`CREATE INDEX IF NOT EXISTS idx_reading_list_user ON reading_list(user_id)`);

      await this.seedData();
      
      this.initialized = true;
    } catch (error: any) {
      console.error('Ошибка инициализации базы данных:', error);
      if (error instanceof Error) {
        console.error('Сообщение об ошибке:', error.message);
        if (error.stack) {
          console.error('Стек:', error.stack);
        }
      } else {
        console.error('Неизвестная ошибка:', String(error));
      }
    }
  }

  private async seedData() {
    try {
      const count = await this.get('SELECT COUNT(*) as count FROM books');
      if (count && (count as any).count === 0) {
      const books: Omit<Book, 'id' | 'created_at' | 'updated_at'>[] = [
        {
          title: 'Гарри Поттер и философский камень',
          author: 'Дж. К. Роулинг',
          isbn: '978-5-353-00511-4',
          cover: 'https://example.com/harry-potter.jpg',
          description: 'Одиннадцатилетний мальчик-сирота Гарри Поттер живет у своих тетушки и дядюшки и даже не подозревает, что он на самом деле волшебник. Но однажды приходит письмо, которое меняет его жизнь навсегда...',
          published_year: 1997,
          pages: 320,
          publisher: 'Росмэн',
          categories: 'Фэнтези, Детская литература',
          rating: 4.8,
          language: 'ru',
        },
        {
          title: 'Властелин колец',
          author: 'Дж. Р. Р. Толкин',
          isbn: '978-5-17-090256-4',
          cover: 'https://example.com/lotr.jpg',
          description: 'Эпическая фантастическая сага о Средиземье, где хоббит Фродо Бэггинс должен уничтожить Кольцо Всевластия, чтобы спасти мир от зла.',
          published_year: 1954,
          pages: 1200,
          publisher: 'АСТ',
          categories: 'Фэнтези, Приключения',
          rating: 4.9,
          language: 'ru',
        },
        {
          title: '1984',
          author: 'Джордж Оруэлл',
          isbn: '978-5-17-090257-1',
          cover: 'https://example.com/1984.jpg',
          description: 'Антиутопический роман о тоталитарном обществе, где правительство контролирует каждую мысль и действие граждан.',
          published_year: 1949,
          pages: 328,
          publisher: 'АСТ',
          categories: 'Антиутопия, Политическая литература',
          rating: 4.7,
          language: 'ru',
        },
        {
          title: 'Машина времени',
          author: 'Герберт Уэллс',
          isbn: '978-5-17-090258-8',
          cover: 'https://example.com/time-machine.jpg',
          description: 'Научно-фантастический роман о путешествии во времени, где изобретатель отправляется в далекое будущее и встречает две расы: элоев и морлоков.',
          published_year: 1895,
          pages: 150,
          publisher: 'АСТ',
          categories: 'Научная фантастика, Приключения',
          rating: 4.5,
          language: 'ru',
        },
        {
          title: 'Преступление и наказание',
          author: 'Фёдор Достоевский',
          isbn: '978-5-17-090259-5',
          cover: 'https://example.com/crime-punishment.jpg',
          description: 'Психологический роман о студенте Раскольникове, который совершает убийство и переживает муки совести.',
          published_year: 1866,
          pages: 671,
          publisher: 'АСТ',
          categories: 'Классическая литература, Психологический роман',
          rating: 4.6,
          language: 'ru',
        },
      ];

      for (const book of books) {
        await this.run(
          `INSERT INTO books (title, author, isbn, cover, description, published_year, pages, publisher, categories, rating, language)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            book.title,
            book.author,
            book.isbn,
            book.cover,
            book.description,
            book.published_year,
            book.pages,
            book.publisher,
            book.categories,
            book.rating,
            book.language,
          ]
        );
      }
      }
    } catch (error: any) {
      console.error('Ошибка при добавлении тестовых данных:', error);
    }
  }

  run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve(this);
      });
    });
  }

  get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row as T);
      });
    });
  }

  all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows as T[]);
      });
    });
  }

  close(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

export const db = new Database();

