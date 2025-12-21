import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ReadingListItem } from '../../types';
import * as api from '../../services/api';

interface ReadingListState {
  books: ReadingListItem[];
  loading: boolean;
  error: string | null;
}

const initialState: ReadingListState = {
  books: [],
  loading: false,
  error: null,
};

export const fetchReadingList = createAsyncThunk(
  'readingList/fetch',
  async (userId: number) => {
    const response = await api.getReadingList(userId);
    return response.books;
  }
);

export const addToReadingList = createAsyncThunk(
  'readingList/add',
  async ({ userId, bookId }: { userId: number; bookId: number }, { rejectWithValue }) => {
    try {
      await api.addToReadingList(userId, bookId);
      const response = await api.getReadingList(userId);
      return response.books;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Ошибка добавления в список');
    }
  }
);

export const removeFromReadingList = createAsyncThunk(
  'readingList/remove',
  async ({ userId, bookId }: { userId: number; bookId: number }) => {
    await api.removeFromReadingList(userId, bookId);
    return bookId;
  }
);

const readingListSlice = createSlice({
  name: 'readingList',
  initialState,
  reducers: {
    clearReadingList: (state) => {
      state.books = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReadingList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReadingList.fulfilled, (state, action: PayloadAction<ReadingListItem[]>) => {
        state.loading = false;
        state.books = action.payload;
      })
      .addCase(fetchReadingList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка загрузки списка для чтения';
      })
      .addCase(addToReadingList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addToReadingList.fulfilled, (state, action: PayloadAction<ReadingListItem[]>) => {
        state.loading = false;
        state.books = action.payload;
      })
      .addCase(addToReadingList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка добавления в список';
      })
      .addCase(removeFromReadingList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeFromReadingList.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.books = state.books.filter((book) => book.id !== action.payload);
      })
      .addCase(removeFromReadingList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Ошибка удаления из списка';
      });
  },
});

export const { clearReadingList } = readingListSlice.actions;
export default readingListSlice.reducer;



