import { configureStore } from '@reduxjs/toolkit';
import tasksReducer from './features/tasks-slice';
import walletReducer from './features/wallet-slice';

export const makeStore = () => configureStore({
  reducer: {
    tasks: tasksReducer,
    wallet: walletReducer
  }
});

// set types for AppStore, RootState, and AppDispatch
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
