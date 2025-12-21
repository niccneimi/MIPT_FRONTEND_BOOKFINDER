import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { BookCard } from '../BookCard';
import { Book } from '../../../types';

const mockBook: Book = {
  id: 1,
  title: 'Тестовая книга',
  author: 'Тестовый автор',
  published_year: 2023,
  pages: 300,
  publisher: 'Тестовый издатель',
  categories: 'Фантастика',
  rating: 4.5,
};

const renderWithRouter = (component: React.ReactElement) => {
  return render(<MemoryRouter>{component}</MemoryRouter>);
};

describe('BookCard', () => {
  it('отображает название и автора книги', () => {
    renderWithRouter(<BookCard book={mockBook} />);
    expect(screen.getByText('Тестовая книга')).toBeInTheDocument();
    expect(screen.getByText('Тестовый автор')).toBeInTheDocument();
  });

  it('отображает год публикации', () => {
    renderWithRouter(<BookCard book={mockBook} />);
    expect(screen.getByText('2023')).toBeInTheDocument();
  });

  it('отображает объяснение соответствия для семантического поиска', () => {
    const bookWithMatch: Book = {
      ...mockBook,
      match_reason: 'Книга содержит тему "путешествие во времени"',
      relevance_score: 0.92,
    };
    renderWithRouter(<BookCard book={bookWithMatch} />);
    expect(screen.getByText(/Книга содержит тему/)).toBeInTheDocument();
    expect(screen.getByText(/Релевантность: 92%/)).toBeInTheDocument();
  });
});

