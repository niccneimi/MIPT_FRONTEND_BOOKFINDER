import { configureStore } from '@reduxjs/toolkit';
import booksReducer from './slices/booksSlice';
import authReducer from './slices/authSlice';
import readingListReducer from './slices/readingListSlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    books: booksReducer,
    auth: authReducer,
    readingList: readingListReducer,
    notifications: notificationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;



