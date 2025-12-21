import dotenv from 'dotenv';
dotenv.config();

import axios from 'axios';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = process.env.DATA_DIR || path.join(__dirname, '../../data');
try {
  mkdirSync(dataDir, { recursive: true });
} catch (error: any) {
}

const dbPath = path.join(dataDir, 'books.db');

class SimpleDB {
  private db: sqlite3.Database | null = null;
  private ready: Promise<void>;

  constructor() {
    this.ready = new Promise((resolve, reject) => {
      try {
        this.db = new sqlite3.Database(dbPath, (err) => {
          if (err) {
            console.error('Ошибка подключения к базе данных:', err);
            reject(err);
          } else {
            console.log('Подключено к SQLite базе данных');
            resolve();
          }
        });
      } catch (error: any) {
        console.error('Ошибка создания подключения к БД:', error.message);
        reject(error);
      }
    });
  }

  async waitReady(): Promise<void> {
    await this.ready;
  }

  run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
    if (!this.db) {
      throw new Error('База данных не инициализирована');
    }
    return new Promise((resolve, reject) => {
      this.db!.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve(this);
      });
    });
  }

  get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
    if (!this.db) {
      throw new Error('База данных не инициализирована');
    }
    return new Promise((resolve, reject) => {
      this.db!.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row as T);
      });
    });
  }

  close(): Promise<void> {
    if (!this.db) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      this.db!.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

let db: SimpleDB;

try {
  db = new SimpleDB();
} catch (error: any) {
  console.error('Критическая ошибка при создании подключения к БД:', error.message);
  process.exit(1);
}

interface Book {
  id?: number;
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
  created_at?: string;
  updated_at?: string;
}

interface OpenLibraryBook {
  title: string;
  author_name?: string[];
  isbn?: string[];
  cover_i?: number;
  first_publish_year?: number;
  number_of_pages_median?: number;
  publisher?: string[];
  subject?: string[];
  language?: string[];
  first_sentence?: string[];
}

async function importBooksFromOpenLibrary(query: string, limit: number = 100) {
  try {
    console.log(`\n📚 Импорт книг по запросу: "${query}"`);
    
    const response = await axios.get('https://openlibrary.org/search.json', {
      params: {
        q: query,
        limit,
        language: 'rus',
        fields: 'title,author_name,isbn,cover_i,first_publish_year,number_of_pages_median,publisher,subject,language,first_sentence',
      },
      timeout: 30000,
    });

    const books = response.data.docs as OpenLibraryBook[];
    console.log(`   Найдено ${books.length} книг в Open Library`);

    if (books.length === 0) {
      console.log(`   ⚠ Книги не найдены для запроса: "${query}"`);
      return { imported: 0, skipped: 0, errors: 0 };
    }

    let imported = 0;
    let skipped = 0;
    let errors = 0;

    for (const olBook of books) {
      try {
        if (!olBook.title || !olBook.author_name || olBook.author_name.length === 0) {
          skipped++;
          continue;
        }

        const author = olBook.author_name[0];
        const title = olBook.title.trim();

        const existing = await db.get<Book>(
          'SELECT * FROM books WHERE LOWER(title) = LOWER(?) AND LOWER(author) = LOWER(?)',
          [title, author]
        );

        if (existing) {
          skipped++;
          continue;
        }

        let description = undefined;
        if (olBook.first_sentence && olBook.first_sentence.length > 0) {
          description = olBook.first_sentence[0];
          if (description.length > 500) {
            description = description.substring(0, 497) + '...';
          }
        }

        let categories = undefined;
        if (olBook.subject && olBook.subject.length > 0) {
          categories = olBook.subject
            .filter(s => s.length < 50)
            .slice(0, 3)
            .join(', ');
        }

        const book: Omit<Book, 'id' | 'created_at' | 'updated_at'> = {
          title,
          author,
          isbn: olBook.isbn?.[0] || undefined,
          cover: olBook.cover_i 
            ? `https://covers.openlibrary.org/b/id/${olBook.cover_i}-L.jpg`
            : undefined,
          description,
          published_year: olBook.first_publish_year || undefined,
          pages: olBook.number_of_pages_median || undefined,
          publisher: olBook.publisher?.[0] || undefined,
          categories,
          rating: undefined,
          language: 'ru',
        };

        await db.run(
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

        imported++;
        console.log(`   ✓ Импортирована: "${book.title}" - ${book.author}`);
      } catch (error: any) {
        errors++;
        console.error(`   ✗ Ошибка при импорте "${olBook.title}":`, error.message);
      }
    }

    console.log(`   📊 Результат: добавлено ${imported}, пропущено ${skipped}, ошибок ${errors}`);
    return { imported, skipped, errors };
  } catch (error: any) {
    console.error(`   ✗ Ошибка импорта для запроса "${query}":`, error.message);
    return { imported: 0, skipped: 0, errors: 1 };
  }
}

async function main() {
  try {
    console.log('🚀 Начало импорта книг из Open Library API...\n');
    
    await db.waitReady();
    console.log('✓ База данных подключена\n');

    const queries = [
      'фантастика',
      'детектив',
      'роман',
      'классическая литература',
      'фэнтези',
      'приключения',
      'научная фантастика',
      'любовный роман',
      'исторический роман',
      'триллер',
      'бизнес',
      'сатира',
      'комедия',
      'философия',
      'классика',
      'психология',
      'экономика',
      'юмор',
      'фантастический роман',
      'детективный роман',
      'роман-эпопея',
      'притча',
      'сказка',
      'трагедия',
      'маркетинг'
    ];

    let totalImported = 0;
    let totalSkipped = 0;
    let totalErrors = 0;

    for (let i = 0; i < queries.length; i++) {
      const query = queries[i];
      const result = await importBooksFromOpenLibrary(query, 100);
      
      totalImported += result.imported;
      totalSkipped += result.skipped;
      totalErrors += result.errors;

      if (i < queries.length - 1) {
        console.log('   ⏳ Ожидание 1 секунда перед следующим запросом...');
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('📈 Итоговая статистика импорта:');
    console.log(`   ✓ Добавлено книг: ${totalImported}`);
    console.log(`   ⊘ Пропущено (дубликаты/неполные данные): ${totalSkipped}`);
    console.log(`   ✗ Ошибок: ${totalErrors}`);
    console.log('='.repeat(50));

    await db.close();
    console.log('\n✅ Импорт завершен!');
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Критическая ошибка:');
    if (error instanceof Error) {
      console.error('Сообщение:', error.message);
      if (error.stack) {
        console.error('Стек:', error.stack);
      }
    } else {
      console.error('Ошибка:', String(error));
    }
    process.exit(1);
  }
}

main();
