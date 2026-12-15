import { configureStore } from '@reduxjs/toolkit';

export const makeStore = () => configureStore({
  reducer: {}
});

// set types for AppStore, RootState, and AppDispatch
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
