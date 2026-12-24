import { createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState, AppDispatch } from './store';

interface AsyncThunkType {
  state: RootState;
  dispatch: AppDispatch;
}

export const createAppAsyncThunk = createAsyncThunk.withTypes<AsyncThunkType>();
