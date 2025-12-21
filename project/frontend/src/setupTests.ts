import '@testing-library/jest-dom';

const originalEnv = process.env;
beforeAll(() => {
  process.env = {
    ...originalEnv,
    VITE_API_URL: 'http://localhost:5000/api',
  };
});

afterAll(() => {
  process.env = originalEnv;
});
