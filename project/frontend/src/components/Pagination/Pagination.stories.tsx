import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { Pagination } from './Pagination';
import booksReducer from '../../store/slices/booksSlice';

const meta: Meta<typeof Pagination> = {
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  decorators: [
    (Story) => {
      const mockStore = configureStore({
        reducer: {
          books: booksReducer,
        },
        preloadedState: {
          books: {
            searchResults: {
              books: [],
              total: 50,
              page: 1,
              limit: 20,
            },
            semanticResults: null,
            books: [],
            currentBook: null,
            searchQuery: 'test',
            searchType: 'regular' as const,
            sortBy: 'relevance' as const,
            page: 1,
            limit: 20,
            loading: false,
            error: null,
          },
        },
      });
      return (
        <Provider store={mockStore}>
          <Story />
        </Provider>
      );
    },
  ],
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const Default: Story = {};

export const LastPage: Story = {
  decorators: [
    (Story) => {
      const mockStore = configureStore({
        reducer: {
          books: booksReducer,
        },
        preloadedState: {
          books: {
            searchResults: {
              books: [],
              total: 50,
              page: 3,
              limit: 20,
            },
            semanticResults: null,
            books: [],
            currentBook: null,
            searchQuery: 'test',
            searchType: 'regular' as const,
            sortBy: 'relevance' as const,
            page: 3,
            limit: 20,
            loading: false,
            error: null,
          },
        },
      });
      return (
        <Provider store={mockStore}>
          <Story />
        </Provider>
      );
    },
  ],
};

