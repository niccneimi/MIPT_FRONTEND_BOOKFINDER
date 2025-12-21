import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '../../store/store';
import { Header } from './Header';

const meta: Meta<typeof Header> = {
  title: 'Components/Header',
  component: Header,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Provider store={store}>
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      </Provider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Header>;

export const Default: Story = {};

export const Authenticated: Story = {
  decorators: [
    (Story) => {
      const mockStore = {
        ...store,
        getState: () => ({
          auth: {
            user: { id: 1, email: 'test@example.com', name: 'Test User' },
            isAuthenticated: true,
            token: 'mock-token',
            loading: false,
            error: null,
          },
        }),
      };
      return (
        <Provider store={mockStore as any}>
          <MemoryRouter>
            <Story />
          </MemoryRouter>
        </Provider>
      );
    },
  ],
};

