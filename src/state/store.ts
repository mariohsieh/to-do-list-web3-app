import { configureStore } from '@reduxjs/toolkit';
import walletReducer from './features/wallet-slice';

export const makeStore = () => configureStore({
  reducer: {
    wallet: walletReducer
  }
});

// set types for AppStore, RootState, and AppDispatch
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
