import type { Meta, StoryObj } from '@storybook/react';
import { BookCard } from './BookCard';
import { Book } from '../../types';

const meta: Meta<typeof BookCard> = {
  title: 'Components/BookCard',
  component: BookCard,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof BookCard>;

const mockBook: Book = {
  id: 1,
  title: 'Гарри Поттер и философский камень',
  author: 'Дж. К. Роулинг',
  published_year: 1997,
  pages: 320,
  publisher: 'Росмэн',
  categories: 'Фэнтези, Детская литература',
  rating: 4.8,
};

export const Default: Story = {
  args: {
    book: mockBook,
  },
};

export const WithCover: Story = {
  args: {
    book: {
      ...mockBook,
      cover: 'https://example.com/cover.jpg',
    },
  },
};

export const SemanticSearch: Story = {
  args: {
    book: {
      ...mockBook,
      match_reason: 'Книга содержит тему "магия" и "школа"',
      relevance_score: 0.92,
    },
  },
};

