# BookFinder - Книжный поисковик

BookFinder — это платформа для поиска книг с умным семантическим поиском через LLM. Пользователи могут искать книги по названию, автору, ISBN или описывать что хотят прочитать на естественном языке.

## Основные возможности

- 🔍 **Умный поиск** - Поиск книг по названию, автору или ISBN
- 🧠 **Семантический поиск** - Поиск книг по описанию с помощью LLM (Perplexity API)
- 📚 **Детальная информация** - Полная информация о каждой книге
- 📖 **Список для чтения** - Персональный список книг в аккаунте пользователя
- 🔐 **Аутентификация** - Регистрация и вход в систему
- 📱 **Адаптивный дизайн** - Корректное отображение на всех устройствах

## Технологический стек

### Frontend
- **TypeScript**
- **React 18**
- **Redux Toolkit**
- **React Router**
- **Vite**
- **CSS Modules**

### Backend
- **Node.js**
- **Express**
- **SQLite**
- **JWT**
- **Perplexity API**

### Тестирование
- **Jest**
- **React Testing Library**
- **Storybook**
- **Playwright**

## Структура проекта

```
project/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── services/
│   │   └── types/
│   ├── e2e/
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── database.ts
│   │   └── server.ts
│   └── package.json
├── data/
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Установка и запуск

### Предварительные требования

- Node.js 20+
- npm
- Docker и Docker Compose

### Локальная разработка

1. **Клонируйте репозиторий и перейдите в директорию project**

2. **Установите зависимости:**
```bash
npm install
```

3. **Настройте переменные окружения:**
```bash
cd backend
cp .env.example .env
# Отредактируйте .env и добавьте PERPLEXITY_API_KEY

cd ../frontend
cp .env.example .env
# Отредактируйте .env если нужно изменить URL API
```

4. **Запустите проект:**
```bash
npm run dev
```
1. **Откройте браузер:**
```
http://localhost:3000
```

### Запуск с Docker в проде

1. **Создайте файл `.env` в корне проекта:**
```bash
JWT_SECRET=your-secret-key
PERPLEXITY_API_KEY=your-api-key
TUNA_TOKEN=your_tuna_token
```
TUNA_TOKEN нужно получить на сайте tuna.am

2. **Соберите и запустите контейнеры:**
```bash
docker-compose up --build
```

3. **Приложение будет доступно по адресу:**
```
http://your-tuna-subdomain
```

## Тестирование

### Unit-тесты
```bash
cd frontend
npm test
```

### Storybook
```bash
cd frontend
npm run storybook
```

### E2E тесты (Playwright)

1. **Backend запущен:**
```bash
cd backend
npm run dev
```

2. **В другом терминале запустите тесты:**
```bash
cd frontend
npm run test:e2e
```

## API Endpoints

### Книги
- `GET /api/books/search?q=query&page=1&limit=20&sort=relevance` - Поиск книг
- `GET /api/books/:id` - Получить книгу по ID
- `GET /api/books/isbn/:isbn` - Поиск по ISBN
- `POST /api/books/semantic-search` - Семантический поиск
- `POST /api/books` - Создать книгу (требует авторизации)
- `PUT /api/books/:id` - Обновить книгу (требует авторизации)
- `DELETE /api/books/:id` - Удалить книгу (требует авторизации)

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход

### Список для чтения
- `GET /api/users/:id/reading-list` - Получить список (требует авторизации)
- `POST /api/users/:id/reading-list` - Добавить книгу (требует авторизации)
- `DELETE /api/users/:id/reading-list/:bookId` - Удалить книгу (требует авторизации)

## Архитектура и принятые решения

### Frontend
- **Redux Toolkit** выбран для централизованного управления состоянием и упрощения работы с асинхронными операциями через `createAsyncThunk`
- **CSS Modules** используются для изоляции стилей и предотвращения конфликтов
- **React Router** обеспечивает клиентскую маршрутизацию с поддержкой SPA
- Компоненты разделены на презентационные (BookCard, BookList) и контейнерные (страницы)

### Backend
- **SQLite** выбран для простоты развертывания (не требует отдельного сервера БД)
- **Express** как стандартный и надежный фреймворк для Node.js
- **JWT** для stateless аутентификации

### Семантический поиск
- Интеграция с **Perplexity API** для анализа запросов на естественном языке
- Извлечение тем, настроения и ключевых слов из запроса пользователя
- Поиск книг по описаниям и категориям с объяснением соответствия