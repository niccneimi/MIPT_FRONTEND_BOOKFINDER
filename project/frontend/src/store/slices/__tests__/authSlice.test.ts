import authReducer, { logout, clearError } from '../authSlice';
import { register } from '../authSlice';

const initialState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
};

describe('authSlice', () => {
  it('должен очистить ошибку', () => {
    const stateWithError = {
      ...initialState,
      error: 'Ошибка входа',
    };
    const action = clearError();
    const state = authReducer(stateWithError, action);
    expect(state.error).toBeNull();
  });

  it('должен выполнить выход', () => {
    const stateWithAuth = {
      ...initialState,
      user: { id: 1, email: 'test@test.com', name: 'Test' },
      token: 'token123',
      isAuthenticated: true,
    };
    const action = logout();
    const state = authReducer(stateWithAuth, action);
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('должен обработать успешную регистрацию', () => {
    const mockResponse = {
      token: 'token123',
      user: {
        id: 1,
        email: 'test@test.com',
        name: 'Test User',
      },
    };

    const action = register.fulfilled(mockResponse, 'requestId', {
      email: 'test@test.com',
      password: 'password',
      name: 'Test User',
    });

    const state = authReducer(initialState, action);
    expect(state.loading).toBe(false);
    expect(state.user).toEqual(mockResponse.user);
    expect(state.token).toBe(mockResponse.token);
    expect(state.isAuthenticated).toBe(true);
  });

  it('должен обработать ошибку регистрации', () => {
    const action = register.rejected(
      { message: 'Пользователь уже существует' } as any,
      'requestId',
      { email: 'test@test.com', password: 'password', name: 'Test' }
    );

    const state = authReducer(initialState, action);
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Пользователь уже существует');
  });
});

